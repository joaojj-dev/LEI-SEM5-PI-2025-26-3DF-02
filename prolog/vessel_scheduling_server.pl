:- use_module(library(http/thread_httpd)).
:- use_module(library(http/http_dispatch)).
:- use_module(library(http/http_cors)).
:- use_module(library(http/http_json)).
:- use_module(library(http/json)).

:- set_setting(http:cors, [*]).

% NOVO: Health check
:- http_handler('/api/pp/health', handle_health, []).

handle_health(_Request) :-
    cors_enable,
    get_time(Now),
    Response = _{
        status: "Healthy",
        service: "Prolog Vessel Scheduling",
        timestamp: Now
    },
    reply_json(Response).

% Endpoint principal
:- http_handler('/api/pp/vessel-scheduling', handle_vessel_schedule, []).

handle_vessel_schedule(Request) :-
    cors_enable(Request, [methods([post])]),
    http_read_json_dict(Request, Data),

    Vessels = Data.get(vessels),
    Docks = Data.get(docks),
    Cranes = Data.get(cranes),
    Staff = Data.get(staff),
    AllowMultiCrane = Data.get(allow_multi_crane, false),
    CompareStrategies = Data.get(compare_strategies, false),

    ( CompareStrategies = true ->
        compute_comparison(Vessels, Docks, Cranes, Staff, Response)
    ; AllowMultiCrane = true ->
        compute_with_multi_crane_fallback(Vessels, Docks, Cranes, Staff, Response)
    ;
        compute_single_crane(Vessels, Docks, Cranes, Staff, Response)
    ),

    reply_json(Response).

% === Single-Crane Computation ===
compute_single_crane(Vessels, Docks, Cranes, Staff, Response) :-
    optimize_schedule_single_crane(Vessels, Docks, Cranes, Staff, Schedule, TotalDelay, CraneHours),
    Response = _{
        status: "Success",
        message: "Single-crane scheduling completed",
        total_delay: TotalDelay,
        schedule: Schedule,
        strategy_used: "single-crane",
        total_crane_hours: CraneHours,
        multi_crane_windows_count: 0
    }.

% === Multi-Crane with Fallback ===
compute_with_multi_crane_fallback(Vessels, Docks, Cranes, Staff, Response) :-
    % First try single-crane
    optimize_schedule_single_crane(Vessels, Docks, Cranes, Staff, SingleSchedule, SingleDelay, SingleCraneHours),

    ( SingleDelay > 0 ->
        % If there's delay, try multi-crane
        optimize_schedule_multi_crane(Vessels, Docks, Cranes, Staff, MultiSchedule, MultiDelay, MultiCraneHours, MultiCraneUsages, MultiCraneCount),
        Response = _{
            status: "Success",
            message: "Multi-crane strategy applied due to delays in single-crane solution",
            total_delay: MultiDelay,
            schedule: MultiSchedule,
            strategy_used: "multi-crane",
            total_crane_hours: MultiCraneHours,
            multi_crane_windows_count: MultiCraneCount,
            multi_crane_usages: MultiCraneUsages
        }
    ;
        % No delay, use single-crane
        Response = _{
            status: "Success",
            message: "Single-crane scheduling sufficient (no delays)",
            total_delay: SingleDelay,
            schedule: SingleSchedule,
            strategy_used: "single-crane",
            total_crane_hours: SingleCraneHours,
            multi_crane_windows_count: 0
        }
    ).

% === Strategy Comparison ===
compute_comparison(Vessels, Docks, Cranes, Staff, Response) :-
    optimize_schedule_single_crane(Vessels, Docks, Cranes, Staff, SingleSchedule, SingleDelay, SingleCraneHours),
    optimize_schedule_multi_crane(Vessels, Docks, Cranes, Staff, MultiSchedule, MultiDelay, MultiCraneHours, MultiCraneUsages, MultiCraneCount),

    length(SingleSchedule, SingleTaskCount),
    length(MultiSchedule, MultiTaskCount),
    length(Vessels, VesselCount),

    ( VesselCount > 0 ->
        SingleAvgDelay is SingleDelay / VesselCount,
        MultiAvgDelay is MultiDelay / VesselCount
    ;
        SingleAvgDelay = 0,
        MultiAvgDelay = 0
    ),

    % Determine recommendation
    ( MultiDelay < SingleDelay ->
        Recommendation = "Multi-crane strategy recommended: significantly reduces delays"
    ; MultiDelay =:= SingleDelay, MultiCraneHours > SingleCraneHours ->
        Recommendation = "Single-crane strategy recommended: same delay with fewer resources"
    ; MultiDelay =:= SingleDelay ->
        Recommendation = "Both strategies equivalent: use single-crane for simplicity"
    ;
        Recommendation = "Single-crane strategy recommended: lower delay or similar performance"
    ),

    Response = _{
        status: "Success",
        message: "Strategy comparison completed",
        total_delay: MultiDelay,
        schedule: MultiSchedule,
        strategy_used: "multi-crane",
        total_crane_hours: MultiCraneHours,
        multi_crane_windows_count: MultiCraneCount,
        multi_crane_usages: MultiCraneUsages,
        comparison: _{
            single_crane: _{
                total_delay: SingleDelay,
                total_crane_hours: SingleCraneHours,
                tasks_count: SingleTaskCount,
                multi_crane_windows_count: 0,
                average_delay_per_vessel: SingleAvgDelay
            },
            multi_crane: _{
                total_delay: MultiDelay,
                total_crane_hours: MultiCraneHours,
                tasks_count: MultiTaskCount,
                multi_crane_windows_count: MultiCraneCount,
                average_delay_per_vessel: MultiAvgDelay
            },
            recommendation: Recommendation
        }
    }.

% === Single-Crane Scheduling Algorithm ===
optimize_schedule_single_crane(Vessels, Docks, Cranes, Staff, Schedule, TotalDelay, TotalCraneHours) :-
    sort_by_edd(Vessels, SortedVessels),
    assign_resources_single(SortedVessels, Docks, Cranes, Staff, 0, 0, Schedule, TotalDelay, TotalCraneHours).

assign_resources_single([], _, _, _, TotalDelay, TotalCraneHours, [], TotalDelay, TotalCraneHours).
assign_resources_single([Vessel|Rest], Docks, Cranes, Staff, AccDelay, AccCraneHours, [Task|Schedule], TotalDelay, TotalCraneHours) :-
    Docks = [DockId|_],
    Cranes = [CraneId|_],
    Staff = [StaffId|_],

    parse_time(Vessel.arrival, iso_8601, ArrivalTime),
    parse_time(Vessel.desired_departure, iso_8601, DesiredDep),

    Vessel.operations = [Op|_],
    Duration = Op.duration,

    EndTime is ArrivalTime + (Duration * 60),
    Delay is max(0, EndTime - DesiredDep),

    CraneHours is Duration / 60,

    format_time(atom(StartISO), '%Y-%m-%dT%H:%M:%SZ', ArrivalTime),
    format_time(atom(EndISO), '%Y-%m-%dT%H:%M:%SZ', EndTime),

    Task = _{
        task_id: Vessel.vessel_id,
        vessel_id: Vessel.vessel_id,
        dock_id: DockId,
        crane_id: CraneId,
        staff_id: StaffId,
        start_time: StartISO,
        end_time: EndISO,
        operation_type: Op.type
    },

    NewAccDelay is AccDelay + Delay,
    NewAccCraneHours is AccCraneHours + CraneHours,
    assign_resources_single(Rest, Docks, Cranes, Staff, NewAccDelay, NewAccCraneHours, Schedule, TotalDelay, TotalCraneHours).

% === Multi-Crane Scheduling Algorithm ===
optimize_schedule_multi_crane(Vessels, Docks, Cranes, Staff, Schedule, TotalDelay, TotalCraneHours, MultiCraneUsages, MultiCraneCount) :-
    sort_by_edd(Vessels, SortedVessels),
    assign_resources_multi(SortedVessels, Docks, Cranes, Staff, 0, 0, [], 0, Schedule, TotalDelay, TotalCraneHours, MultiCraneUsages, MultiCraneCount).

assign_resources_multi([], _, _, _, TotalDelay, TotalCraneHours, UsagesAcc, CountAcc, [], TotalDelay, TotalCraneHours, UsagesAcc, CountAcc).
assign_resources_multi([Vessel|Rest], Docks, Cranes, Staff, AccDelay, AccCraneHours, UsagesAcc, CountAcc, Tasks, TotalDelay, TotalCraneHours, MultiCraneUsages, MultiCraneCount) :-
    Docks = [DockId|_],
    Staff = [StaffId|_],

    parse_time(Vessel.arrival, iso_8601, ArrivalTime),
    parse_time(Vessel.desired_departure, iso_8601, DesiredDep),

    Vessel.operations = [Op|_],
    Duration = Op.duration,

    % Calculate if we need multiple cranes
    SingleCraneEndTime is ArrivalTime + (Duration * 60),
    SingleCraneDelay is max(0, SingleCraneEndTime - DesiredDep),

    ( SingleCraneDelay > 0, length(Cranes, CraneCount), CraneCount > 1 ->
        % Use multiple cranes to reduce delay
        length(Cranes, NumCranes),
        ReducedDuration is Duration / NumCranes,
        EndTime is ArrivalTime + (ReducedDuration * 60),
        Delay is max(0, EndTime - DesiredDep),
        CraneHours is (ReducedDuration / 60) * NumCranes,

        % Create tasks for each crane
        format_time(atom(StartISO), '%Y-%m-%dT%H:%M:%SZ', ArrivalTime),
        format_time(atom(EndISO), '%Y-%m-%dT%H:%M:%SZ', EndTime),

        create_multi_crane_tasks(Vessel.vessel_id, DockId, Cranes, StaffId, StartISO, EndISO, Op.type, CraneTasks),

        % Record multi-crane usage
        NewUsage = _{
            vessel_id: Vessel.vessel_id,
            start_time: StartISO,
            end_time: EndISO,
            crane_ids: Cranes,
            reason: "Minimize departure delay"
        },
        NewUsagesAcc = [NewUsage|UsagesAcc],
        NewCountAcc is CountAcc + 1
    ;
        % Use single crane
        Cranes = [CraneId|_],
        EndTime is ArrivalTime + (Duration * 60),
        Delay is max(0, EndTime - DesiredDep),
        CraneHours is Duration / 60,

        format_time(atom(StartISO), '%Y-%m-%dT%H:%M:%SZ', ArrivalTime),
        format_time(atom(EndISO), '%Y-%m-%dT%H:%M:%SZ', EndTime),

        CraneTasks = [_{
            task_id: Vessel.vessel_id,
            vessel_id: Vessel.vessel_id,
            dock_id: DockId,
            crane_id: CraneId,
            staff_id: StaffId,
            start_time: StartISO,
            end_time: EndISO,
            operation_type: Op.type
        }],

        NewUsagesAcc = UsagesAcc,
        NewCountAcc = CountAcc
    ),

    append(CraneTasks, RestTasks, Tasks),
    NewAccDelay is AccDelay + Delay,
    NewAccCraneHours is AccCraneHours + CraneHours,
    assign_resources_multi(Rest, Docks, Cranes, Staff, NewAccDelay, NewAccCraneHours, NewUsagesAcc, NewCountAcc, RestTasks, TotalDelay, TotalCraneHours, MultiCraneUsages, MultiCraneCount).

create_multi_crane_tasks(_, _, [], _, _, _, _, []).
create_multi_crane_tasks(VesselId, DockId, [CraneId|RestCranes], StaffId, StartISO, EndISO, OpType, [Task|RestTasks]) :-
    Task = _{
        task_id: VesselId,
        vessel_id: VesselId,
        dock_id: DockId,
        crane_id: CraneId,
        staff_id: StaffId,
        start_time: StartISO,
        end_time: EndISO,
        operation_type: OpType,
        additional_cranes: RestCranes
    },
    create_multi_crane_tasks(VesselId, DockId, RestCranes, StaffId, StartISO, EndISO, OpType, RestTasks).

% === Utility predicates ===
sort_by_edd(Vessels, Sorted) :-
    predsort(compare_edd, Vessels, Sorted).

compare_edd(<, V1, V2) :-
    parse_time(V1.desired_departure, iso_8601, T1),
    parse_time(V2.desired_departure, iso_8601, T2),
    T1 < T2.
compare_edd(>, _, _).

:- http_server(http_dispatch, [port(5000)]).