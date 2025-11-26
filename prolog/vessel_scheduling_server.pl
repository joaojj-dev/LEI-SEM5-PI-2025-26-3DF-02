:- use_module(library(http/thread_httpd)).
:- use_module(library(http/http_dispatch)).
:- use_module(library(http/http_cors)).
:- use_module(library(http/http_json)).
:- use_module(library(http/json)).
:- use_module(library(lists)).

:- set_setting(http:cors, [*]).

:- http_handler('/api/pp/health', handle_health, []).
:- http_handler('/api/pp/vessel-scheduling', handle_vessel_schedule, []).
:- http_handler('/api/pp/vessel-scheduling-greedy', handle_vessel_schedule_greedy, []).
:- http_handler('/api/pp/vessel-scheduling-multi-crane', handle_vessel_schedule_multi_crane, []).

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
        algorithm: "EDD-Based Optimal"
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
        algorithm: "FCFS Greedy"
    }),

    reply_json(ResultWithTime).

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
        computation_time_seconds: ComputationTime
    }),

    reply_json(ResultWithTime).

optimize_schedule(Vessels, Docks, Cranes, Staff, StorageAreas, Response) :-
    validate_resources(Docks, Cranes, Staff, StorageAreas, ValidationWarnings),

    (   ValidationWarnings \= []
    ->  Response = _{
            status: "Failed",
            message: "Insufficient resources for scheduling",
            is_feasible: false,
            warnings: ValidationWarnings,
            total_delay: 0,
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

        Response = _{
            status: Status,
            message: Message,
            is_feasible: IsFeasible,
            warnings: DetailedWarnings,
            total_delay: TotalDelay,
            schedule: Schedule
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
            total_delay: 0,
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
                total_delay: 0,
                schedule: SingleSchedule,
                strategy_used: "single_crane",
                multi_crane_needed: false,
                algorithm: "EDD-Based Single-Crane Optimal",
                metrics: _{
                    single_crane: _{
                        total_delay_minutes: 0,
                        crane_hours: SingleCraneHours,
                        multi_crane_operations: 0,
                        computation_time: SingleTime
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

    Response = _{
        status: Status,
        message: Message,
        is_feasible: IsFeasible,
        warnings: ChosenWarnings,
        total_delay: ChosenDelay,
        schedule: ChosenSchedule,
        strategy_used: StrategyUsed,
        multi_crane_needed: (StrategyUsed = "multi_crane"),
        algorithm: "Adaptive Multi-Crane Optimizer",
        metrics: _{
            single_crane: _{
                total_delay_minutes: SingleDelay,
                crane_hours: SingleCraneHours,
                multi_crane_operations: SingleMultiOps,
                computation_time: SingleTime
            },
            multi_crane: _{
                total_delay_minutes: MultiDelay,
                crane_hours: MultiCraneHours,
                multi_crane_operations: MultiMultiOps,
                computation_time: MultiTime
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
        Delay is max(0, EndTime - DesiredDep),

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
            Delay,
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

        NewAccDelay is AccDelay + Delay,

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
        SingleDelay is max(0, SingleEnd - DesiredDep),

        % If single crane meets deadline or we have limited resources, use it
        (   SingleDelay =:= 0
        ->  OptimalAllocation = allocation(1, [CraneState], [StaffState], DockState, BaseDuration)
        ;   % Try multiple cranes to reduce delay
            try_multi_crane_allocation(
                ResourceState,
                ServedDocks,
                ArrivalTime,
                DesiredDep,
                BaseDuration,
                NumContainers,
                SingleDelay,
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
    SingleDelay,
    DockState,
    FirstCrane,
    FirstStaff,
    OptimalAllocation
) :-
    % Find second crane and staff
    (   find_additional_crane_and_staff(
            ResourceState,
            ArrivalTime,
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
        MultiDelay is max(0, MultiEnd - DesiredDep),

        % Use multi-crane if delay reduction is significant (>15%)
        DelayReduction is SingleDelay - MultiDelay,
        ImprovementPercent is (DelayReduction / max(1, SingleDelay)) * 100,

        (   ImprovementPercent >= 15
        ->  OptimalAllocation = allocation(
                NumCranes,
                [FirstCrane, SecondCrane],
                [FirstStaff, SecondStaff],
                DockState,
                AdjustedDuration
            )
        ;   % Multi-crane doesn't help enough, use single
            OptimalAllocation = allocation(1, [FirstCrane], [FirstStaff], DockState, BaseDuration)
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
        is_multi_crane: (TotalCranes > 1)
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

    % Update all cranes
    findall(CraneId, member(crane_state(CraneId, _), CraneStates), CraneIds),
    update_multiple_cranes(OldState.cranes, CraneIds, EndTime, NewCranes),

    % Update all staff
    findall(StaffId, member(staff_state(StaffId, _), StaffStates), StaffIds),
    update_multiple_staff(OldState.staff, StaffIds, EndTime, NewStaff),

    % Simplified: extract IDs from states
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
    validate_resources(Docks, Cranes, Staff, StorageAreas, ValidationWarnings),

    (   ValidationWarnings \= []
    ->  Response = _{
            status: "Failed",
            message: "Insufficient resources for scheduling",
            is_feasible: false,
            warnings: ValidationWarnings,
            total_delay: 0,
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

        Response = _{
            status: Status,
            message: Message,
            is_feasible: IsFeasible,
            warnings: DetailedWarnings,
            total_delay: TotalDelay,
            schedule: Schedule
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
        Delay is max(0, EndTime - DesiredDep),

        format_time(atom(StartISO), '%Y-%m-%dT%H:%M:%SZ', StartTime),
        format_time(atom(EndISO), '%Y-%m-%dT%H:%M:%SZ', EndTime),

        VesselId = Vessel.get(vessel_id, 0),
        TaskId is AccDelay + 1,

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
            delay_minutes: Delay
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

        NewAccDelay is AccDelay + Delay,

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
    Dock.available_from =< RequiredTime,
    Dock.current_vessel = null,

    % Find first available crane
    member(Crane, ResourceState.cranes),
    Crane.available_from =< RequiredTime,

    % Find first available qualified staff
    member(Staff, ResourceState.staff),
    Staff.available_from =< RequiredTime,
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
        available_from: 0,
        current_vessel: null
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
        Delay is max(0, EndTime - DesiredDep),

        format_time(atom(StartISO), '%Y-%m-%dT%H:%M:%SZ', StartTime),
        format_time(atom(EndISO), '%Y-%m-%dT%H:%M:%SZ', EndTime),

        VesselId = Vessel.get(vessel_id, 0),
        TaskId is AccDelay + 1,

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
            delay_minutes: Delay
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

        NewAccDelay is AccDelay + Delay,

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
    member("STS Crane Operator", Qualifications),
    !.

has_crane_operator_qualification(_) :- fail.

find_available_resources(ResourceState, ServedDocks, RequiredTime, _Duration, Dock, Crane, Staff, true) :-
    member(Dock, ResourceState.docks),
    member(Dock.id, ServedDocks),
    Dock.available_from =< RequiredTime,
    Dock.current_vessel = null,

    member(Crane, ResourceState.cranes),
    Crane.available_from =< RequiredTime,

    member(Staff, ResourceState.staff),
    Staff.available_from =< RequiredTime,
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
    ->  H2 = H.put(_{available_from: EndTime, current_vessel: VesselId})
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
