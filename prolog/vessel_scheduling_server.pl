:- use_module(library(http/thread_httpd)).
:- use_module(library(http/http_dispatch)).
:- use_module(library(http/http_cors)).
:- use_module(library(http/http_json)).
:- use_module(library(http/json)).
:- use_module(library(lists)).
:- use_module(library(random)).
:- use_module(library(yall)).

:- set_setting(http:cors, [*]).

:- http_handler('/api/pp/health', handle_health, []).
:- http_handler('/api/pp/vessel-scheduling', handle_vessel_schedule, []).
:- http_handler('/api/pp/vessel-scheduling-greedy', handle_vessel_schedule_greedy, []).
:- http_handler('/api/pp/vessel-scheduling-multi-crane', handle_vessel_schedule_multi_crane, []).
:- http_handler('/api/pp/vessel-scheduling-genetic', handle_genetic_schedule, []).
:- http_handler('/api/pp/vessel-scheduling-auto', handle_vessel_schedule_auto, []).
:- http_handler('/api/pp/rebalance', handle_rebalance, []).

% ---------------------------------------------------------------------------
% Algorithm selection policy (configurable thresholds/weights)
% ---------------------------------------------------------------------------
algorithm_policy_thresholds(_{
    % Score weights: total_score = vessels*V + operations*O + cranes*C
    weights: _{vessels: 5, operations: 2, cranes: 1},
    % Score breakpoints
    small_max_score: 80,
    medium_max_score: 180,
    % Time limits (seconds) for "time constrained" classification
    tight_time_limit_seconds: 5,
    relaxed_time_limit_seconds: 20
}).

handle_health(_Request) :-
    cors_enable,
    get_time(Now),
    Response = _{
        status: "Healthy",
        service: "Prolog Vessel Scheduling",
        timestamp: Now
    },
    reply_json(Response).

handle_vessel_schedule(Request) :-
    cors_enable(Request, [methods([post])]),
    http_read_json_dict(Request, Data),

    Vessels = Data.get(vessels),
    Docks = Data.get(docks),
    Cranes = Data.get(cranes),
    Staff = Data.get(staff),
    StorageAreas = Data.get(storage_areas),

    get_time(StartTime),
    optimize_schedule(Vessels, Docks, Cranes, Staff, StorageAreas, Result),
    get_time(EndTime),
    ComputationTime is EndTime - StartTime,

    ResultWithTime = Result.put(_{
        computation_time_seconds: ComputationTime,
        algorithm: "optimal"
    }),

    reply_json(ResultWithTime).

handle_vessel_schedule_greedy(Request) :-
    cors_enable(Request, [methods([post])]),
    http_read_json_dict(Request, Data),

    Vessels = Data.get(vessels),
    Docks = Data.get(docks),
    Cranes = Data.get(cranes),
    Staff = Data.get(staff),
    StorageAreas = Data.get(storage_areas),

    get_time(StartTime),
    greedy_schedule(Vessels, Docks, Cranes, Staff, StorageAreas, Result),
    get_time(EndTime),
    ComputationTime is EndTime - StartTime,

    ResultWithTime = Result.put(_{
        computation_time_seconds: ComputationTime,
        algorithm: "greedy"
    }),

    reply_json(ResultWithTime).

handle_vessel_schedule_auto(Request) :-
    cors_enable(Request, [methods([post])]),
    http_read_json_dict(Request, Data),

    Vessels = Data.get(vessels),
    Docks = Data.get(docks),
    Cranes = Data.get(cranes),
    Staff = Data.get(staff),
    StorageAreas = Data.get(storage_areas),
    RawParams = Data.get(params, _{}),
    normalize_params(RawParams, Params),
    TimeLimit = Data.get(time_limit_seconds, 0),

    algorithm_policy_thresholds(Thresholds),
    problem_selection_metrics(
        Vessels, Cranes, Staff, StorageAreas, TimeLimit, Thresholds, Metrics
    ),
    pick_algorithm(Metrics, SelectedAlgorithm, Reason),

    format(user_output, 'AUTO scheduling selection => ~w (~w)~n', [SelectedAlgorithm, Reason]),

    run_algorithm(SelectedAlgorithm, Vessels, Docks, Cranes, Staff, StorageAreas, Params, BaseResult, ComputationTime),

    FinalTime = BaseResult.get(computation_time_seconds, ComputationTime),
    ResultWithMeta = BaseResult.put(_{
        computation_time_seconds: FinalTime,
        algorithm: SelectedAlgorithm,
        selection_reason: Reason,
        selection_metrics: Metrics,
        selection_policy: Thresholds
    }),

    reply_json(ResultWithMeta).

handle_rebalance(Request) :-
    format(user_output, 'Rebalancing request received~n', []),
    handle_vessel_schedule_auto(Request).

% ---------------------------------------------------------------------------
% Algorithm auto-selection helpers
% ---------------------------------------------------------------------------

problem_selection_metrics(Vessels, Cranes, Staff, StorageAreas, TimeLimit, Thresholds, Metrics) :-
    length(Vessels, VesselCount),
    length(Cranes, CraneCount),
    length(Staff, StaffCount),
    length(StorageAreas, StorageCount),
    count_operations(Vessels, OperationCount),

    % Weighted score captures combined scale
    Weights = Thresholds.weights,
    Score is VesselCount * Weights.vessels + OperationCount * Weights.operations + CraneCount * Weights.cranes,

    classify_scale(Score, Thresholds, Scale),
    classify_time(TimeLimit, Thresholds, TimeClass),

    Metrics = _{
        vessels: VesselCount,
        operations: OperationCount,
        cranes: CraneCount,
        staff: StaffCount,
        storage_areas: StorageCount,
        score: Score,
        scale: Scale,
        time_limit_seconds: TimeLimit,
        time_class: TimeClass
    }.

count_operations([], 0).
count_operations([V|Rest], Total) :-
    Ops = V.get(operations, []),
    length(Ops, Count),
    count_operations(Rest, RestCount),
    Total is Count + RestCount.

classify_scale(Score, Thresholds, small) :-
    Score =< Thresholds.small_max_score,
    !.
classify_scale(Score, Thresholds, medium) :-
    Score =< Thresholds.medium_max_score,
    !.
classify_scale(_, _, large).

classify_time(TimeLimit, Thresholds, none) :-
    TimeLimit =< 0,
    !.
classify_time(TimeLimit, Thresholds, tight) :-
    TimeLimit =< Thresholds.tight_time_limit_seconds,
    !.
classify_time(TimeLimit, Thresholds, moderate) :-
    TimeLimit =< Thresholds.relaxed_time_limit_seconds,
    !.
classify_time(_, _, relaxed).

pick_algorithm(Metrics, Algorithm, Reason) :-
    Scale = Metrics.scale,
    TimeClass = Metrics.time_class,
    TimeLimit = Metrics.time_limit_seconds,
    Score = Metrics.score,
    (   TimeClass = tight
    ->  Algorithm = "genetic",
        format(string(Reason), "Time limit (~2f s) is tight -> using genetic algorithm", [TimeLimit])
    ;   Scale = small
    ->  Algorithm = "optimal",
        format(string(Reason), "Small instance (score=~2f) -> using optimal (EDD-based)", [Score])
    ;   Scale = medium
    ->  Algorithm = "greedy",
        format(string(Reason), "Medium instance (score=~2f) -> using heuristic greedy", [Score])
    ;   Algorithm = "genetic",
        format(string(Reason), "Large instance (score=~2f) -> using genetic algorithm", [Score])
    ).

run_algorithm("optimal", Vessels, Docks, Cranes, Staff, StorageAreas, _, Result, ComputationTime) :-
    get_time(StartTime),
    optimize_schedule(Vessels, Docks, Cranes, Staff, StorageAreas, BaseResult),
    get_time(EndTime),
    ComputationTime is EndTime - StartTime,
    Result = BaseResult.put(_{algorithm: "optimal"}).
run_algorithm("greedy", Vessels, Docks, Cranes, Staff, StorageAreas, _, Result, ComputationTime) :-
    get_time(StartTime),
    greedy_schedule(Vessels, Docks, Cranes, Staff, StorageAreas, BaseResult),
    get_time(EndTime),
    ComputationTime is EndTime - StartTime,
    Result = BaseResult.put(_{algorithm: "greedy"}).
run_algorithm("multi-crane", Vessels, Docks, Cranes, Staff, StorageAreas, _, Result, ComputationTime) :-
    get_time(StartTime),
    optimize_schedule_with_multi_crane(Vessels, Docks, Cranes, Staff, StorageAreas, BaseResult),
    get_time(EndTime),
    ComputationTime is EndTime - StartTime,
    Result = BaseResult.put(_{algorithm: "multi-crane"}).
run_algorithm("genetic", Vessels, Docks, Cranes, Staff, StorageAreas, ParamsIn, Result, ComputationTime) :-
    normalize_params(ParamsIn, Params),
    get_time(StartTime),
    genetic_schedule(Vessels, Docks, Cranes, Staff, StorageAreas, Params, BaseResult),
    get_time(EndTime),
    ComputationTime is EndTime - StartTime,
    Result = BaseResult.put(_{algorithm: "genetic"}).
run_algorithm(_, Vessels, Docks, Cranes, Staff, StorageAreas, Params, Result, ComputationTime) :-
    % Default fallback to greedy if algo not recognized
    run_algorithm("greedy", Vessels, Docks, Cranes, Staff, StorageAreas, Params, Result, ComputationTime).

normalize_params(Params, Clean) :-
    (   is_dict(Params) -> Clean = Params ; Clean = _{}).

handle_vessel_schedule_multi_crane(Request) :-
    cors_enable(Request, [methods([post])]),
    http_read_json_dict(Request, Data),

    Vessels = Data.get(vessels),
    Docks = Data.get(docks),
    Cranes = Data.get(cranes),
    Staff = Data.get(staff),
    StorageAreas = Data.get(storage_areas),

    get_time(StartTime),
    optimize_schedule_with_multi_crane(
        Vessels, Docks, Cranes, Staff, StorageAreas, Result
    ),
    get_time(EndTime),
    ComputationTime is EndTime - StartTime,

    ResultWithTime = Result.put(_{
        computation_time_seconds: ComputationTime,
        algorithm: "multi-crane"
    }),

    reply_json(ResultWithTime).

handle_genetic_schedule(Request) :-
    cors_enable(Request, [methods([post])]),
    http_read_json_dict(Request, Data),

    Vessels = Data.get(vessels),
    Docks = Data.get(docks),
    Cranes = Data.get(cranes),
    Staff = Data.get(staff),
    StorageAreas = Data.get(storage_areas),
    RawParams = Data.get(params, _{}),
    normalize_params(RawParams, Params),

    get_time(StartTime),
    genetic_schedule(Vessels, Docks, Cranes, Staff, StorageAreas, Params, Result),
    get_time(EndTime),
    ComputationTime is EndTime - StartTime,

    ResultWithTime = Result.put(_{
        computation_time_seconds: ComputationTime,
        algorithm: "genetic"
    }),

    reply_json(ResultWithTime).

optimize_schedule(Vessels, Docks, Cranes, Staff, StorageAreas, Response) :-
    get_time(Start),
    validate_resources(Docks, Cranes, Staff, StorageAreas, ValidationWarnings),

    (   ValidationWarnings \= []
    ->  Response = _{
            status: "Failed",
            message: "Insufficient resources for scheduling",
            is_feasible: false,
            warnings: ValidationWarnings,
            total_delay_minutes: 0,
            schedule: []
        }
    ;   sort_by_edd(Vessels, SortedVessels),
        initialize_resource_state(Docks, Cranes, Staff, ResourceState),
        assign_resources_optimized(
            SortedVessels,
            ResourceState,
            StorageAreas,
            [],
            Schedule,
            0,
            TotalDelay,
            DetailedWarnings
        ),

        (   DetailedWarnings = []
        ->  Status = "Success",
            IsFeasible = true,
            Message = "Scheduling completed successfully"
        ;   Status = "Warning",
            IsFeasible = true,
            Message = "Scheduling completed with some warnings"
        ),

        get_time(End),
        ComputationTime is End - Start,
        calculate_crane_hours(Schedule, CraneHours),
        count_multi_crane_operations(Schedule, 0, MultiOps),

        Response = _{
            status: Status,
            message: Message,
            is_feasible: IsFeasible,
            warnings: DetailedWarnings,
            total_delay_minutes: TotalDelay,
            schedule: Schedule,
            metrics: _{
                single_crane: _{
                    total_delay_minutes: TotalDelay,
                    crane_hours: CraneHours,
                    multi_crane_operations: MultiOps,
                    computation_time_seconds: ComputationTime
                }
            }
        }
    ).

optimize_schedule_with_multi_crane(Vessels, Docks, Cranes, Staff, StorageAreas, Response) :-
    validate_resources(Docks, Cranes, Staff, StorageAreas, ValidationWarnings),

    (   ValidationWarnings \= []
    ->  Response = _{
            status: "Failed",
            message: "Insufficient resources for scheduling",
            is_feasible: false,
            warnings: ValidationWarnings,
            total_delay_minutes: 0,
            schedule: [],
            strategy_used: "none",
            multi_crane_needed: false
        }
    ;
        sort_by_edd(Vessels, SortedVessels),
        initialize_resource_state(Docks, Cranes, Staff, ResourceState),

        get_time(SingleStart),
        assign_resources_optimized(
            SortedVessels,
            ResourceState,
            StorageAreas,
            [],
            SingleSchedule,
            0,
            SingleDelay,
            SingleWarnings
        ),
        get_time(SingleEnd),
        SingleTime is SingleEnd - SingleStart,

        calculate_crane_hours(SingleSchedule, SingleCraneHours),
        count_multi_crane_operations(SingleSchedule, 0, SingleMultiCraneOps),


        (   SingleDelay > 0
        ->  get_time(MultiStart),
            assign_resources_multi_crane(
                SortedVessels,
                ResourceState,
                StorageAreas,
                Cranes,
                Staff,
                [],
                MultiSchedule,
                0,
                MultiDelay,
                MultiWarnings
            ),
            get_time(MultiEnd),
            MultiTime is MultiEnd - MultiStart,

            calculate_crane_hours(MultiSchedule, MultiCraneHours),
            count_multi_crane_operations(MultiSchedule, 0, MultiMultiCraneOps),

            % Step 3: Compare strategies and choose best
            compare_strategies(
                SingleSchedule, SingleDelay, SingleWarnings, SingleCraneHours, SingleMultiCraneOps, SingleTime,
                MultiSchedule, MultiDelay, MultiWarnings, MultiCraneHours, MultiMultiCraneOps, MultiTime,
                Response
            )
        ;
            Response = _{
                status: "Success",
                message: "Single-crane scheduling eliminated all delays",
                is_feasible: true,
                warnings: SingleWarnings,
                total_delay_minutes: 0,
                schedule: SingleSchedule,
                strategy_used: "single_crane",
                multi_crane_needed: false,
                algorithm: "optimal",
                metrics: _{
                    single_crane: _{
                        total_delay_minutes: 0,
                        crane_hours: SingleCraneHours,
                        multi_crane_operations: 0,
                        computation_time_seconds: SingleTime
                    }
                }
            }
        )
    ).

compare_strategies(
    SingleSchedule, SingleDelay, SingleWarnings, SingleCraneHours, SingleMultiOps, SingleTime,
    MultiSchedule, MultiDelay, MultiWarnings, MultiCraneHours, MultiMultiOps, MultiTime,
    Response
) :-
    % Calculate improvement metrics
    DelayReduction is SingleDelay - MultiDelay,
    DelayReductionPercent is (DelayReduction / max(1, SingleDelay)) * 100,
    CraneHoursIncrease is MultiCraneHours - SingleCraneHours,

    (   (MultiDelay < SingleDelay, DelayReductionPercent >= 10)
    ->
        ChosenSchedule = MultiSchedule,
        ChosenDelay = MultiDelay,
        ChosenWarnings = MultiWarnings,
        StrategyUsed = "multi_crane",
        Message = "Multi-crane strategy reduced delays significantly"
    ;   (MultiDelay =:= 0, SingleDelay > 0)
    ->
        ChosenSchedule = MultiSchedule,
        ChosenDelay = 0,
        ChosenWarnings = MultiWarnings,
        StrategyUsed = "multi_crane",
        Message = "Multi-crane strategy eliminated all delays"
    ;
        ChosenSchedule = SingleSchedule,
        ChosenDelay = SingleDelay,
        ChosenWarnings = SingleWarnings,
        StrategyUsed = "single_crane",
        Message = "Single-crane strategy is optimal (multi-crane not beneficial)"
    ),

    (   ChosenWarnings = []
    ->  Status = "Success",
        IsFeasible = true
    ;   Status = "Warning",
        IsFeasible = true
    ),

    (StrategyUsed = "multi_crane" -> MultiCraneNeeded = true ; MultiCraneNeeded = false),

    Response = _{
        status: Status,
        message: Message,
        is_feasible: IsFeasible,
        warnings: ChosenWarnings,
        total_delay_minutes: ChosenDelay,
        schedule: ChosenSchedule,
        strategy_used: StrategyUsed,
        multi_crane_needed: MultiCraneNeeded,
        algorithm: "multi-crane",
        metrics: _{
            single_crane: _{
                total_delay_minutes: SingleDelay,
                crane_hours: SingleCraneHours,
                multi_crane_operations: SingleMultiOps,
                computation_time_seconds: SingleTime
            },
            multi_crane: _{
                total_delay_minutes: MultiDelay,
                crane_hours: MultiCraneHours,
                multi_crane_operations: MultiMultiOps,
                computation_time_seconds: MultiTime
            },
            comparison: _{
                delay_reduction_minutes: DelayReduction,
                delay_reduction_percent: DelayReductionPercent,
                crane_hours_increase: CraneHoursIncrease,
                strategy_chosen: StrategyUsed
            }
        }
    }.

assign_resources_multi_crane([], _, _, _, _, Schedule, Schedule, Delay, Delay, []).

assign_resources_multi_crane(
    [Vessel|Rest],
    ResourceState,
    StorageAreas,
    Cranes,
    Staff,
    AccSchedule,
    FinalSchedule,
    AccDelay,
    TotalDelay,
    AllWarnings
) :-
    Operations = Vessel.get(operations, []),

    assign_vessel_operations_multi_crane(
        Vessel,
        Operations,
        ResourceState,
        StorageAreas,
        Cranes,
        Staff,
        AccSchedule,
        NewSchedule,
        AccDelay,
        NewDelay,
        OperationWarnings,
        NewResourceState
    ),

    assign_resources_multi_crane(
        Rest,
        NewResourceState,
        StorageAreas,
        Cranes,
        Staff,
        NewSchedule,
        FinalSchedule,
        NewDelay,
        TotalDelay,
        RestWarnings
    ),

    append(OperationWarnings, RestWarnings, AllWarnings).

% Assign operations for a vessel with multi-crane support
assign_vessel_operations_multi_crane(
    _, [], ResourceState, _, _, _, Schedule, Schedule, Delay, Delay, [], ResourceState
).

assign_vessel_operations_multi_crane(
    Vessel,
    [Op|RestOps],
    ResourceState,
    StorageAreas,
    AllCranes,
    AllStaff,
    AccSchedule,
    FinalSchedule,
    AccDelay,
    TotalDelay,
    AllWarnings,
    FinalResourceState
) :-
    BaseDuration = Op.get(duration, 0),
    StorageAreaId = Op.get(storage_area_id, 1),
    OperationType = Op.get(type, "unloading"),
    NumContainers = Op.get(containers, 1),

    parse_time(Vessel.arrival, iso_8601, ArrivalTime),
    parse_time(Vessel.desired_departure, iso_8601, DesiredDep),

    % Get served docks
    (   member(SA, StorageAreas),
        SA.id = StorageAreaId,
        SA.get(capacity, 0) > 0
    ->  ServedDocks = SA.get(served_docks, [])
    ;   ServedDocks = []
    ),

    % Try to find optimal number of cranes (1, 2, or more)
    find_optimal_crane_allocation(
        ResourceState,
        ServedDocks,
        ArrivalTime,
        DesiredDep,
        BaseDuration,
        NumContainers,
        AllCranes,
        AllStaff,
        OptimalAllocation
    ),

    (   OptimalAllocation \= failed
    ->  % Successfully allocated resources
        OptimalAllocation = allocation(NumCranes, CraneStates, StaffStates, DockState, AdjustedDuration),

        SetupTime = 0, % Simplified - could use max of crane setup times

        max_list([
            ArrivalTime,
            DockState.available_from
        ], EarliestStart),

        StartTime is EarliestStart + (SetupTime * 60),
        EndTime is StartTime + (AdjustedDuration * 60),
        DelaySeconds is max(0, EndTime - DesiredDep),
        DelayMinutes is DelaySeconds / 60,

        format_time(atom(StartISO), '%Y-%m-%dT%H:%M:%SZ', StartTime),
        format_time(atom(EndISO), '%Y-%m-%dT%H:%M:%SZ', EndTime),

        VesselId = Vessel.get(vessel_id, 0),
        DockId = DockState.id,

        % Create tasks for each crane assigned
        create_multi_crane_tasks(
            CraneStates,
            StaffStates,
            VesselId,
            DockId,
            StorageAreaId,
            StartISO,
            EndISO,
            OperationType,
            DelayMinutes,
            NumCranes,
            AccSchedule,
            NewAccSchedule
        ),

        % Update all allocated resources
        update_multi_crane_resources(
            ResourceState,
            DockId,
            CraneStates,
            StaffStates,
            EndTime,
            VesselId,
            NewResourceState
        ),

        NewAccDelay is AccDelay + DelayMinutes,

        assign_vessel_operations_multi_crane(
            Vessel,
            RestOps,
            NewResourceState,
            StorageAreas,
            AllCranes,
            AllStaff,
            NewAccSchedule,
            FinalSchedule,
            NewAccDelay,
            TotalDelay,
            RestWarnings,
            FinalResourceState
        ),

        AllWarnings = RestWarnings

    ;   % Cannot schedule - add warning
        format(atom(Warning),
            'Operation ~w for vessel ~w could not be scheduled (multi-crane)',
            [OperationType, Vessel.get(vessel_id, 0)]),

        assign_vessel_operations_multi_crane(
            Vessel,
            RestOps,
            ResourceState,
            StorageAreas,
            AllCranes,
            AllStaff,
            AccSchedule,
            FinalSchedule,
            AccDelay,
            TotalDelay,
            RestWarnings,
            FinalResourceState
        ),

        AllWarnings = [Warning|RestWarnings]
    ).

% Find optimal number of cranes to minimize delay
find_optimal_crane_allocation(
    ResourceState,
    ServedDocks,
    ArrivalTime,
    DesiredDep,
    BaseDuration,
    NumContainers,
    _AllCranes,
    _AllStaff,
    OptimalAllocation
) :-
    % Try single crane first
    (   find_available_resources(
            ResourceState,
            ServedDocks,
            ArrivalTime,
            BaseDuration,
            DockState,
            CraneState,
            StaffState,
            true
        )
    ->  % Single crane works
        max_list([ArrivalTime, DockState.available_from, CraneState.available_from, StaffState.available_from], Start),
        SingleEnd is Start + (BaseDuration * 60),
        SingleDelaySeconds is max(0, SingleEnd - DesiredDep),
        SingleDelayMinutes is SingleDelaySeconds / 60,

        % If single crane meets deadline or we have limited resources, use it
        (   SingleDelayMinutes =:= 0
        ->  OptimalAllocation = allocation(1, [CraneState], [StaffState], DockState, BaseDuration)
        ;   % Try multiple cranes to reduce delay
            try_multi_crane_allocation(
                ResourceState,
                ServedDocks,
                ArrivalTime,
                DesiredDep,
                BaseDuration,
            NumContainers,
            DockState,
            CraneState,
            StaffState,
            OptimalAllocation
        )
        )
    ;   OptimalAllocation = failed
    ).

% Try to allocate 2+ cranes if it reduces delay significantly
try_multi_crane_allocation(
    ResourceState,
    ServedDocks,
    ArrivalTime,
    DesiredDep,
    BaseDuration,
    NumContainers,
    DockState,
    FirstCrane,
    FirstStaff,
    OptimalAllocation
) :-
    max_list([ArrivalTime, DockState.available_from, FirstCrane.available_from, FirstStaff.available_from], EarliestStart),
    % Find second crane and staff
    (   find_additional_crane_and_staff(
            ResourceState,
            EarliestStart,
            FirstCrane.id,
            FirstStaff.id,
            SecondCrane,
            SecondStaff
        )
    ->  % Calculate reduced duration with 2 cranes
        % Assuming 2 cranes can work in parallel, reducing time by ~40%
        % (not 50% due to coordination overhead)
        NumCranes = 2,
        ReductionFactor = 0.6, % 40% time reduction
        AdjustedDuration is BaseDuration * ReductionFactor,

        max_list([
            ArrivalTime,
            DockState.available_from,
            FirstCrane.available_from,
            SecondCrane.available_from,
            FirstStaff.available_from,
            SecondStaff.available_from
        ], MultiStart),

        MultiEnd is MultiStart + (AdjustedDuration * 60),
        MultiDelaySeconds is max(0, MultiEnd - DesiredDep),
        MultiDelayMinutes is MultiDelaySeconds / 60,

        % Prefer multi-crane when a second crane and staff are available
        OptimalAllocation = allocation(
            NumCranes,
            [FirstCrane, SecondCrane],
            [FirstStaff, SecondStaff],
            DockState,
            AdjustedDuration
        )
    ;   % Can't find second crane, use single
        OptimalAllocation = allocation(1, [FirstCrane], [FirstStaff], DockState, BaseDuration)
    ).

% Find additional crane and staff (different from already allocated)
find_additional_crane_and_staff(ResourceState, RequiredTime, UsedCraneId, UsedStaffId, Crane, Staff) :-
    member(Crane, ResourceState.cranes),
    Crane.id \= UsedCraneId,
    Crane.available_from =< RequiredTime,

    member(Staff, ResourceState.staff),
    Staff.id \= UsedStaffId,
    Staff.available_from =< RequiredTime,
    has_crane_operator_qualification(Staff),
    !.

% Create tasks for multi-crane operations
create_multi_crane_tasks([], [], _, _, _, _, _, _, _, _, Schedule, Schedule).

create_multi_crane_tasks(
    [Crane|RestCranes],
    [Staff|RestStaff],
    VesselId,
    DockId,
    StorageAreaId,
    StartISO,
    EndISO,
    OperationType,
    Delay,
    TotalCranes,
    AccSchedule,
    FinalSchedule
) :-
    length(AccSchedule, TaskCount),
    TaskId is TaskCount + 1,

    CraneId = Crane.id,
    StaffId = Staff.id,
    (TotalCranes > 1 -> IsMulti = true ; IsMulti = false),

    Task = _{
        task_id: TaskId,
        vessel_id: VesselId,
        dock_id: DockId,
        crane_id: CraneId,
        staff_id: StaffId,
        storage_area_id: StorageAreaId,
        start_time: StartISO,
        end_time: EndISO,
        operation_type: OperationType,
        delay_minutes: Delay,
        num_cranes_used: TotalCranes,
        is_multi_crane: IsMulti
    },

    append(AccSchedule, [Task], NewAccSchedule),

    create_multi_crane_tasks(
        RestCranes,
        RestStaff,
        VesselId,
        DockId,
        StorageAreaId,
        StartISO,
        EndISO,
        OperationType,
        Delay,
        TotalCranes,
        NewAccSchedule,
        FinalSchedule
    ).

% Update resources for multi-crane allocation
update_multi_crane_resources(OldState, DockId, CraneStates, StaffStates, EndTime, VesselId, NewState) :-
    update_dock_list(OldState.docks, DockId, EndTime, VesselId, NewDocks),

    extract_crane_ids(CraneStates, CraneIdList),
    extract_staff_ids(StaffStates, StaffIdList),

    update_multiple_cranes(OldState.cranes, CraneIdList, EndTime, NewCranes),
    update_multiple_staff(OldState.staff, StaffIdList, EndTime, NewStaff),

    NewState = _{
        docks: NewDocks,
        cranes: NewCranes,
        staff: NewStaff
    }.

extract_crane_ids([], []).
extract_crane_ids([C|Rest], [C.id|RestIds]) :-
    extract_crane_ids(Rest, RestIds).

extract_staff_ids([], []).
extract_staff_ids([S|Rest], [S.id|RestIds]) :-
    extract_staff_ids(Rest, RestIds).

update_multiple_cranes(Cranes, [], _, Cranes).
update_multiple_cranes(Cranes, [Id|RestIds], EndTime, FinalCranes) :-
    update_list(Cranes, Id, EndTime, UpdatedCranes),
    update_multiple_cranes(UpdatedCranes, RestIds, EndTime, FinalCranes).

update_multiple_staff(Staff, [], _, Staff).
update_multiple_staff(Staff, [Id|RestIds], EndTime, FinalStaff) :-
    update_list(Staff, Id, EndTime, UpdatedStaff),
    update_multiple_staff(UpdatedStaff, RestIds, EndTime, FinalStaff).

% Calculate total crane-hours used in schedule
calculate_crane_hours([], 0).
calculate_crane_hours([Task|Rest], TotalHours) :-
    parse_time(Task.start_time, iso_8601, Start),
    parse_time(Task.end_time, iso_8601, End),
    TaskHours is (End - Start) / 3600.0,

    % If multi-crane, multiply by number of cranes
    NumCranes = Task.get(num_cranes_used, 1),
    TaskCraneHours is TaskHours * NumCranes,

    calculate_crane_hours(Rest, RestHours),
    TotalHours is TaskCraneHours + RestHours.

% Count number of operations using multiple cranes
count_multi_crane_operations([], Count, Count).
count_multi_crane_operations([Task|Rest], Acc, FinalCount) :-
    IsMultiCrane = Task.get(is_multi_crane, false),
    (   IsMultiCrane = true
    ->  NewAcc is Acc + 1
    ;   NewAcc = Acc
    ),
    count_multi_crane_operations(Rest, NewAcc, FinalCount).

% ============================================================================
% GREEDY SCHEDULING ALGORITHM (FCFS - First Come First Served)
% ============================================================================
% This algorithm prioritizes computational efficiency over optimality.
% It schedules vessels in order of arrival (FCFS) and assigns the first
% available resources that meet requirements, without backtracking or
% optimization.
% ============================================================================

greedy_schedule(Vessels, Docks, Cranes, Staff, StorageAreas, Response) :-
    get_time(Start),
    validate_resources(Docks, Cranes, Staff, StorageAreas, ValidationWarnings),

    (   ValidationWarnings \= []
    ->  Response = _{
            status: "Failed",
            message: "Insufficient resources for scheduling",
            is_feasible: false,
            warnings: ValidationWarnings,
            total_delay_minutes: 0,
            schedule: []
        }
    ;   sort_by_arrival(Vessels, SortedVessels),
        initialize_resource_state(Docks, Cranes, Staff, ResourceState),
        assign_resources_greedy(
            SortedVessels,
            ResourceState,
            StorageAreas,
            [],
            Schedule,
            0,
            TotalDelay,
            DetailedWarnings
        ),

        (   DetailedWarnings = []
        ->  Status = "Success",
            IsFeasible = true,
            Message = "Greedy scheduling completed successfully"
        ;   Status = "Warning",
            IsFeasible = true,
            Message = "Greedy scheduling completed with some warnings"
        ),

        get_time(End),
        ComputationTime is End - Start,
        calculate_crane_hours(Schedule, CraneHours),
        count_multi_crane_operations(Schedule, 0, MultiOps),

        Response = _{
            status: Status,
            message: Message,
            is_feasible: IsFeasible,
            warnings: DetailedWarnings,
            total_delay_minutes: TotalDelay,
            schedule: Schedule,
            metrics: _{
                single_crane: _{
                    total_delay_minutes: TotalDelay,
                    crane_hours: CraneHours,
                    multi_crane_operations: MultiOps,
                    computation_time_seconds: ComputationTime
                }
            }
        }
    ).

% Sort vessels by arrival time (FCFS approach)
sort_by_arrival(Vessels, Sorted) :-
    predsort(compare_arrival, Vessels, Sorted).

compare_arrival(<, V1, V2) :-
    parse_time(V1.arrival, iso_8601, T1),
    parse_time(V2.arrival, iso_8601, T2),
    T1 < T2.
compare_arrival(>, _, _).

% Greedy resource assignment - assigns first available resources
assign_resources_greedy([], _, _, Schedule, Schedule, Delay, Delay, []).

assign_resources_greedy(
    [Vessel|Rest],
    ResourceState,
    StorageAreas,
    AccSchedule,
    FinalSchedule,
    AccDelay,
    TotalDelay,
    AllWarnings
) :-
    Operations = Vessel.get(operations, []),
    assign_vessel_operations_greedy(
        Vessel,
        Operations,
        ResourceState,
        StorageAreas,
        AccSchedule,
        NewSchedule,
        AccDelay,
        NewDelay,
        OperationWarnings,
        NewResourceState
    ),

    assign_resources_greedy(
        Rest,
        NewResourceState,
        StorageAreas,
        NewSchedule,
        FinalSchedule,
        NewDelay,
        TotalDelay,
        RestWarnings
    ),

    append(OperationWarnings, RestWarnings, AllWarnings).

% Greedy operation assignment for a vessel
assign_vessel_operations_greedy(_, [], ResourceState, _, Schedule, Schedule, Delay, Delay, [], ResourceState).

assign_vessel_operations_greedy(
    Vessel,
    [Op|RestOps],
    ResourceState,
    StorageAreas,
    AccSchedule,
    FinalSchedule,
    AccDelay,
    TotalDelay,
    AllWarnings,
    FinalResourceState
) :-
    Duration = Op.get(duration, 0),
    StorageAreaId = Op.get(storage_area_id, 1),
    OperationType = Op.get(type, "unloading"),

    parse_time(Vessel.arrival, iso_8601, ArrivalTime),
    parse_time(Vessel.desired_departure, iso_8601, DesiredDep),

    % Get served docks for the storage area
    (   member(SA, StorageAreas),
        SA.id = StorageAreaId,
        SA.get(capacity, 0) > 0
    ->  ServedDocks = SA.get(served_docks, [])
    ;   ServedDocks = []
    ),

    % Greedy approach: find FIRST available resource set (no optimization)
    find_first_available_resources(
        ResourceState,
        ServedDocks,
        ArrivalTime,
        Duration,
        DockState,
        CraneState,
        StaffState,
        CanSchedule
    ),

    (   CanSchedule = true
    ->  DockId = DockState.id,
        CraneId = CraneState.id,
        StaffId = StaffState.id,
        SetupTime = CraneState.get(setup_time, 0),

        % Calculate start time as max of all availability times
        max_list([
            ArrivalTime,
            DockState.available_from,
            CraneState.available_from,
            StaffState.available_from
        ], EarliestStart),

        StartTime is EarliestStart + (SetupTime * 60),
        EndTime is StartTime + (Duration * 60),
        DelaySeconds is max(0, EndTime - DesiredDep),
        DelayMinutes is DelaySeconds / 60,

        format_time(atom(StartISO), '%Y-%m-%dT%H:%M:%SZ', StartTime),
        format_time(atom(EndISO), '%Y-%m-%dT%H:%M:%SZ', EndTime),

        VesselId = Vessel.get(vessel_id, 0),
        length(AccSchedule, TaskCount),
        TaskId is TaskCount + 1,

        Task = _{
            task_id: TaskId,
            vessel_id: VesselId,
            dock_id: DockId,
            crane_id: CraneId,
            staff_id: StaffId,
            storage_area_id: StorageAreaId,
            start_time: StartISO,
            end_time: EndISO,
            operation_type: OperationType,
            delay_minutes: DelayMinutes,
            num_cranes_used: 1,
            is_multi_crane: false
        },

        append(AccSchedule, [Task], NewAccSchedule),

        % Update resource availability
        update_resource_state(
            ResourceState,
            DockId,
            CraneId,
            StaffId,
            EndTime,
            VesselId,
            NewResourceState
        ),

        NewAccDelay is AccDelay + DelayMinutes,

        assign_vessel_operations_greedy(
            Vessel,
            RestOps,
            NewResourceState,
            StorageAreas,
            NewAccSchedule,
            FinalSchedule,
            NewAccDelay,
            TotalDelay,
            RestWarnings,
            FinalResourceState
        ),

        AllWarnings = RestWarnings

    ;   % Cannot schedule - add warning and continue
        format(atom(Warning),
            'Operation ~w for vessel ~w could not be scheduled',
            [OperationType, Vessel.get(vessel_id, 0)]),

        assign_vessel_operations_greedy(
            Vessel,
            RestOps,
            ResourceState,
            StorageAreas,
            AccSchedule,
            FinalSchedule,
            AccDelay,
            TotalDelay,
            RestWarnings,
            FinalResourceState
        ),

        AllWarnings = [Warning|RestWarnings]
    ).

% Find FIRST available resources (greedy - no optimization)
% This is faster than exhaustive search as it stops at first match
find_first_available_resources(ResourceState, ServedDocks, RequiredTime, _Duration, Dock, Crane, Staff, true) :-
    % Find first available dock
    member(Dock, ResourceState.docks),
    member(Dock.id, ServedDocks),

    % Find first available crane
    member(Crane, ResourceState.cranes),

    % Find first available qualified staff
    member(Staff, ResourceState.staff),
    has_crane_operator_qualification(Staff),
    !. % Cut here for greedy approach - take first match

find_first_available_resources(_, _, _, _, _, _, _, false).

% ============================================================================
% END OF GREEDY ALGORITHM
% ============================================================================

validate_resources(Docks, Cranes, Staff, StorageAreas, Warnings) :-
    findall(W, (
        (Docks = [] -> W = "No docks available" ; fail) ;
        (Cranes = [] -> W = "No cranes available" ; fail) ;
        (Staff = [] -> W = "No staff available" ; fail) ;
        (StorageAreas = [] -> W = "No storage areas available" ; fail)
    ), Warnings).

% ============================================================================
% GENETIC ALGORITHM SCHEDULING (US 4.3.1)
% ============================================================================

genetic_schedule([], _, _, _, _, _, _{
    status: "Success",
    message: "No vessels to schedule",
    is_feasible: true,
    warnings: [],
    total_delay_minutes: 0,
    schedule: [],
    strategy_used: "single_crane",
    multi_crane_needed: false
}).

genetic_schedule(Vessels, Docks, Cranes, Staff, StorageAreas, Params, Response) :-
    validate_resources(Docks, Cranes, Staff, StorageAreas, ValidationWarnings),
    (   ValidationWarnings \= []
    ->  Response = _{
            status: "Failed",
            message: "Insufficient resources for scheduling",
            is_feasible: false,
            warnings: ValidationWarnings,
            total_delay_minutes: 0,
            schedule: []
        }
    ;
        extract_ga_params(Params, PopSize, Generations, MutationRate, CrossoverRate, TimeBudget, Mode),
        (Mode = multi -> Strategy = "multi_crane" ; Strategy = "single_crane"),
        get_time(Start),
        genetic_optimize(Vessels, Docks, Cranes, Staff, StorageAreas, PopSize, Generations, MutationRate, CrossoverRate, TimeBudget, Mode, BestSchedule, BestDelay, BestWarnings),
        get_time(End),
        ComputationTime is End - Start,
        calculate_crane_hours(BestSchedule, CraneHours),
        count_multi_crane_operations(BestSchedule, 0, MultiOps),
        list_to_set(BestWarnings, UniqueWarnings),
        (   BestWarnings = [] -> Status = "Success", Message = "Genetic scheduling completed successfully", Feasible = true
        ;   Status = "Warning", Message = "Genetic scheduling completed with warnings", Feasible = true
        ),
        (MultiOps > 0 -> ActualStrategy = "multi_crane" ; ActualStrategy = Strategy),
        (MultiOps > 0 -> MultiNeeded = true ; MultiNeeded = false),
        Response = _{
            status: Status,
            message: Message,
            is_feasible: Feasible,
            warnings: UniqueWarnings,
            total_delay_minutes: BestDelay,
            schedule: BestSchedule,
            strategy_used: ActualStrategy,
            multi_crane_needed: MultiNeeded,
            computation_time_seconds: ComputationTime,
            metrics: _{
                single_crane: _{
                    total_delay_minutes: BestDelay,
                    crane_hours: CraneHours,
                    multi_crane_operations: MultiOps,
                    computation_time_seconds: ComputationTime
                }
            }
        }
    ).

extract_ga_params(Params, PopSize, Generations, MutationRate, CrossoverRate, TimeBudget, Mode) :-
    (   atom_string(ModeAtom, Params.get(mode, "single")) -> true ; ModeAtom = single),
    (ModeAtom = multi -> Mode = multi ; Mode = single),
    PopSize is Params.get(population, 40),
    Generations is Params.get(generations, 80),
    MutationRate is Params.get(mutation_rate, 0.1),
    CrossoverRate is Params.get(crossover_rate, 0.8),
    TimeBudget is Params.get(time_budget, 0).

genetic_optimize(Vessels, Docks, Cranes, Staff, StorageAreas, PopSize, Generations, MutationRate, CrossoverRate, TimeBudget, Mode, BestSchedule, BestDelay, BestWarnings) :-
    build_initial_population(Vessels, PopSize, InitialPop),
    evaluate_population(InitialPop, Docks, Cranes, Staff, StorageAreas, Mode, EvaluatedPop),
    best_individual(EvaluatedPop, BestInitInd),
    get_time(Start),
    ga_loop(0, Generations, TimeBudget, Start, EvaluatedPop, PopSize, Docks, Cranes, Staff, StorageAreas, Mode, MutationRate, CrossoverRate, BestInitInd, BestInd),
    BestInd = individual(BestDelay, _BestOrder, BestSchedule, BestWarnings).

build_initial_population(Vessels, PopSize, Population) :-
    findall(P, (between(1, PopSize, _), random_permutation(Vessels, P)), Population).

evaluate_population([], _, _, _, _, _, []).
evaluate_population([Order|Rest], Docks, Cranes, Staff, StorageAreas, Mode, [individual(Fitness, Order, Schedule, Warnings)|EvaluatedRest]) :-
    evaluate_order(Order, Docks, Cranes, Staff, StorageAreas, Mode, Fitness, Schedule, Warnings),
    evaluate_population(Rest, Docks, Cranes, Staff, StorageAreas, Mode, EvaluatedRest).

evaluate_order(Order, Docks, Cranes, Staff, StorageAreas, single, Fitness, Schedule, Warnings) :-
    initialize_resource_state(Docks, Cranes, Staff, ResourceState),
    copy_term(ResourceState, CleanState),
    assign_resources_optimized(Order, CleanState, StorageAreas, [], Schedule, 0, Fitness, Warnings).

evaluate_order(Order, Docks, Cranes, Staff, StorageAreas, multi, Fitness, Schedule, Warnings) :-
    initialize_resource_state(Docks, Cranes, Staff, ResourceState),
    copy_term(ResourceState, CleanState),
    assign_resources_multi_crane(Order, CleanState, StorageAreas, Cranes, Staff, [], Schedule, 0, Fitness, Warnings).

ga_loop(Gen, Generations, TimeBudget, StartTime, Population, _, _, _, _, _, _, _, _, BestSoFar, BestSoFar) :-
    (Gen >= Generations -> true ; (TimeBudget > 0, get_time(Now), Elapsed is Now - StartTime, Elapsed >= TimeBudget)).
ga_loop(Gen, Generations, TimeBudget, StartTime, Population, PopSize, Docks, Cranes, Staff, StorageAreas, Mode, MutationRate, CrossoverRate, BestSoFar, BestOut) :-
    tournament_selection_population(Population, PopSize, SelectedOrders),
    produce_offspring(SelectedOrders, PopSize, Docks, Cranes, Staff, StorageAreas, Mode, MutationRate, CrossoverRate, OffspringEvaluated),
    append(Population, OffspringEvaluated, Combined),
    sort_population(Combined, Sorted),
    take(PopSize, Sorted, NewPopulation),
    best_individual(NewPopulation, CurrentBest),
    better_of(BestSoFar, CurrentBest, NewBest),
    NextGen is Gen + 1,
    ga_loop(NextGen, Generations, TimeBudget, StartTime, NewPopulation, PopSize, Docks, Cranes, Staff, StorageAreas, Mode, MutationRate, CrossoverRate, NewBest, BestOut).

produce_offspring(SelectedOrders, Count, Docks, Cranes, Staff, StorageAreas, Mode, MutationRate, CrossoverRate, Offspring) :-
    findall(individual(Fitness, GenesOut, Schedule, Warnings),
        (between(1, Count, _),
         tournament_pick_order(SelectedOrders, Parent1),
         tournament_pick_order(SelectedOrders, Parent2),
         (maybe(CrossoverRate) -> order_crossover(Parent1, Parent2, ChildGenes) ; ChildGenes = Parent1),
         (maybe(MutationRate) -> mutate_swap(ChildGenes, GenesOut) ; GenesOut = ChildGenes),
         evaluate_order(GenesOut, Docks, Cranes, Staff, StorageAreas, Mode, Fitness, Schedule, Warnings)
        ), Offspring).

tournament_selection_population(Population, PopSize, SelectedOrders) :-
    findall(Order, (between(1, PopSize, _), tournament_pick_order_from_population(Population, Order)), SelectedOrders).

tournament_pick_order_from_population(Population, Order) :-
    random_member(individual(F1, O1, _, _), Population),
    random_member(individual(F2, O2, _, _), Population),
    (F1 =< F2 -> Order = O1 ; Order = O2).

tournament_pick_order(Orders, Order) :-
    random_member(O1, Orders),
    random_member(O2, Orders),
    random(R),
    (R < 0.5 -> Order = O1 ; Order = O2).

maybe(Prob) :-
    random(R),
    R =< Prob.

order_crossover(Parent1, Parent2, Child) :-
    length(Parent1, L),
    (L =:= 0 -> Child = [];
        random_between(1, L, Cut),
        length(Prefix, Cut),
        append(Prefix, _, Parent1),
        exclude({Prefix}/[X]>>memberchk(X, Prefix), Parent2, Remaining),
        append(Prefix, Remaining, Child)
    ).

mutate_swap(List, Mutated) :-
    length(List, L),
    (L < 2 -> Mutated = List ;
        random_between(1, L, I),
        random_between(1, L, J),
        swap_positions(I, J, List, Mutated)
    ).

swap_positions(I, J, List, Swapped) :-
    nth1(I, List, ElemI),
    nth1(J, List, ElemJ),
    set_nth1(List, I, ElemJ, Temp),
    set_nth1(Temp, J, ElemI, Swapped).

set_nth1([_|T], 1, X, [X|T]).
set_nth1([H|T], N, X, [H|R]) :-
    N > 1,
    N1 is N - 1,
    set_nth1(T, N1, X, R).

take(0, _, []) :- !.
take(_, [], []) :- !.
take(N, [H|T], [H|Rest]) :-
    N1 is N - 1,
    take(N1, T, Rest).

sort_population(Pop, Sorted) :-
    predsort(compare_individuals, Pop, Sorted).

compare_individuals(<, individual(F1, _, _, _), individual(F2, _, _, _)) :- F1 < F2.
compare_individuals(>, _, _).

best_individual([H|T], Best) :-
    best_individual(T, H, Best).
best_individual([], Best, Best).
best_individual([H|T], CurrentBest, Best) :-
    better_of(H, CurrentBest, Better),
    best_individual(T, Better, Best).

better_of(individual(F1, O1, S1, W1), individual(F2, O2, S2, W2), Best) :-
    (F1 =< F2 -> Best = individual(F1, O1, S1, W1) ; Best = individual(F2, O2, S2, W2)).

initialize_resource_state(Docks, Cranes, Staff, ResourceState) :-
    maplist(init_dock_state, Docks, DockStates),
    maplist(init_crane_state, Cranes, CraneStates),
    maplist(init_staff_state, Staff, StaffStates),
    ResourceState = _{
        docks: DockStates,
        cranes: CraneStates,
        staff: StaffStates
    }.

init_dock_state(Dock, State) :-
    DockId = Dock.id,
    State = _{
        id: DockId,
        available_from: 0
    }.

init_crane_state(Crane, State) :-
    CraneId = Crane.id,
    SetupTime = Crane.get(setup_time, 0),
    State = _{
        id: CraneId,
        available_from: 0,
        setup_time: SetupTime
    }.

init_staff_state(Staff, State) :-
    StaffId = Staff.id,
    Qualifications = Staff.get(qualifications, []),
    State = _{
        id: StaffId,
        available_from: 0,
        qualifications: Qualifications
    }.

sort_by_edd(Vessels, Sorted) :-
    predsort(compare_edd, Vessels, Sorted).

compare_edd(<, V1, V2) :-
    parse_time(V1.desired_departure, iso_8601, T1),
    parse_time(V2.desired_departure, iso_8601, T2),
    T1 < T2.
compare_edd(>, _, _).

assign_resources_optimized([], _, _, Schedule, Schedule, Delay, Delay, []).

assign_resources_optimized(
    [Vessel|Rest],
    ResourceState,
    StorageAreas,
    AccSchedule,
    FinalSchedule,
    AccDelay,
    TotalDelay,
    AllWarnings
) :-
    Operations = Vessel.get(operations, []),
    assign_vessel_operations(
        Vessel,
        Operations,
        ResourceState,
        StorageAreas,
        AccSchedule,
        NewSchedule,
        AccDelay,
        NewDelay,
        OperationWarnings,
        NewResourceState
    ),

    assign_resources_optimized(
        Rest,
        NewResourceState,
        StorageAreas,
        NewSchedule,
        FinalSchedule,
        NewDelay,
        TotalDelay,
        RestWarnings
    ),

    append(OperationWarnings, RestWarnings, AllWarnings).

assign_vessel_operations(_, [], ResourceState, _, Schedule, Schedule, Delay, Delay, [], ResourceState).

assign_vessel_operations(
    Vessel,
    [Op|RestOps],
    ResourceState,
    StorageAreas,
    AccSchedule,
    FinalSchedule,
    AccDelay,
    TotalDelay,
    AllWarnings,
    FinalResourceState
) :-
    Duration = Op.get(duration, 0),
    StorageAreaId = Op.get(storage_area_id, 1),
    OperationType = Op.get(type, "unloading"),

    parse_time(Vessel.arrival, iso_8601, ArrivalTime),
    parse_time(Vessel.desired_departure, iso_8601, DesiredDep),

    (   member(SA, StorageAreas),
        SA.id = StorageAreaId,
        SA.get(capacity, 0) > 0
    ->  ServedDocks = SA.get(served_docks, [])
    ;   ServedDocks = []
    ),

    find_available_resources(
        ResourceState,
        ServedDocks,
        ArrivalTime,
        Duration,
        DockState,
        CraneState,
        StaffState,
        CanSchedule
    ),

    (   CanSchedule = true
    ->  DockId = DockState.id,
        CraneId = CraneState.id,
        StaffId = StaffState.id,
        SetupTime = CraneState.get(setup_time, 0),

        max_list([
            ArrivalTime,
            DockState.available_from,
            CraneState.available_from,
            StaffState.available_from
        ], EarliestStart),

        StartTime is EarliestStart + (SetupTime * 60),
        EndTime is StartTime + (Duration * 60),
        DelaySeconds is max(0, EndTime - DesiredDep),
        DelayMinutes is DelaySeconds / 60,

        format_time(atom(StartISO), '%Y-%m-%dT%H:%M:%SZ', StartTime),
        format_time(atom(EndISO), '%Y-%m-%dT%H:%M:%SZ', EndTime),

        VesselId = Vessel.get(vessel_id, 0),
        length(AccSchedule, TaskCount),
        TaskId is TaskCount + 1,

        Task = _{
            task_id: TaskId,
            vessel_id: VesselId,
            dock_id: DockId,
            crane_id: CraneId,
            staff_id: StaffId,
            storage_area_id: StorageAreaId,
            start_time: StartISO,
            end_time: EndISO,
            operation_type: OperationType,
            delay_minutes: DelayMinutes,
            num_cranes_used: 1,
            is_multi_crane: false
        },

        append(AccSchedule, [Task], NewAccSchedule),

        update_resource_state(
            ResourceState,
            DockId,
            CraneId,
            StaffId,
            EndTime,
            VesselId,
            NewResourceState
        ),

        NewAccDelay is AccDelay + DelayMinutes,

        assign_vessel_operations(
            Vessel,
            RestOps,
            NewResourceState,
            StorageAreas,
            NewAccSchedule,
            FinalSchedule,
            NewAccDelay,
            TotalDelay,
            RestWarnings,
            FinalResourceState
        ),

        AllWarnings = RestWarnings

    ;   format(atom(Warning),
            'Operation ~w for vessel ~w could not be scheduled',
            [OperationType, Vessel.get(vessel_id, 0)]),

        assign_vessel_operations(
            Vessel,
            RestOps,
            ResourceState,
            StorageAreas,
            AccSchedule,
            FinalSchedule,
            AccDelay,
            TotalDelay,
            RestWarnings,
            FinalResourceState
        ),

        AllWarnings = [Warning|RestWarnings]
    ).

has_crane_operator_qualification(Staff) :-
    Qualifications = Staff.get(qualifications, []),
    is_list(Qualifications),
    member(Q, Qualifications),
    string(Q),
    sub_string(Q, _, _, _, "Crane"), % aceita qualquer certificação que contenha "Crane"
    !.

has_crane_operator_qualification(_) :- fail.

find_available_resources(ResourceState, ServedDocks, RequiredTime, _Duration, Dock, Crane, Staff, true) :-
    member(Dock, ResourceState.docks),
    member(Dock.id, ServedDocks),

    member(Crane, ResourceState.cranes),

    member(Staff, ResourceState.staff),
    has_crane_operator_qualification(Staff),
    !.

find_available_resources(_, _, _, _, _, _, _, false).

update_resource_state(OldState, DockId, CraneId, StaffId, EndTime, VesselId, NewState) :-
    update_dock_list(OldState.docks, DockId, EndTime, VesselId, NewDocks),
    update_list(OldState.cranes, CraneId, EndTime, NewCranes),
    update_list(OldState.staff, StaffId, EndTime, NewStaff),
    NewState = _{
        docks: NewDocks,
        cranes: NewCranes,
        staff: NewStaff
    }.

update_dock_list([], _, _, _, []).
update_dock_list([H|T], Id, EndTime, VesselId, [H2|T2]) :-
    (   H.id = Id
    ->  H2 = H.put(_{available_from: EndTime})
    ;   H2 = H
    ),
    update_dock_list(T, Id, EndTime, VesselId, T2).

update_list([], _, _, []).
update_list([H|T], Id, EndTime, [H2|T2]) :-
    (   H.id = Id
    ->  H2 = H.put(available_from, EndTime)
    ;   H2 = H
    ),
    update_list(T, Id, EndTime, T2).

start_server :-
    http_server(http_dispatch, [port(5000)]),
    write('% Started server at http://localhost:5000/'), nl,
    thread_get_message(_).

:- initialization(start_server).
