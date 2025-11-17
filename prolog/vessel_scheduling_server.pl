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

    optimize_schedule(Vessels, Docks, Cranes, Staff, Schedule, TotalDelay),

    Response = _{
        status: "Success",
        message: "Scheduling completed",
        total_delay: TotalDelay,
        schedule: Schedule
    },

    reply_json(Response).

optimize_schedule(Vessels, Docks, Cranes, Staff, Schedule, TotalDelay) :-
    sort_by_edd(Vessels, SortedVessels),
    assign_resources(SortedVessels, Docks, Cranes, Staff, 0, Schedule, TotalDelay).

sort_by_edd(Vessels, Sorted) :-
    predsort(compare_edd, Vessels, Sorted).

compare_edd(<, V1, V2) :-
    parse_time(V1.desired_departure, iso_8601, T1),
    parse_time(V2.desired_departure, iso_8601, T2),
    T1 < T2.
compare_edd(>, _, _).

assign_resources([], _, _, _, TotalDelay, [], TotalDelay).
assign_resources([Vessel|Rest], Docks, Cranes, Staff, AccDelay, [Task|Schedule], TotalDelay) :-
    Docks = [DockId|_],
    Cranes = [CraneId|_],
    Staff = [StaffId|_],

    parse_time(Vessel.arrival, iso_8601, ArrivalTime),
    parse_time(Vessel.desired_departure, iso_8601, DesiredDep),

    Vessel.operations = [Op|_],
    Duration = Op.duration,

    EndTime is ArrivalTime + (Duration * 60),
    Delay is max(0, EndTime - DesiredDep),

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
    assign_resources(Rest, Docks, Cranes, Staff, NewAccDelay, Schedule, TotalDelay).

:- http_server(http_dispatch, [port(5000)]).