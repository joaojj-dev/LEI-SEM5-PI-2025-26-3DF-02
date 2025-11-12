using Planning.WebApi.Models;

namespace Planning.WebApi.Algorithms;

public class SchedulingAlgorithm : ISchedulingAlgorithm
{
    public List<ScheduledTask> Schedule(
        List<StaffDto> staff,
        List<ResourceDto> resources,
        PlanningRequest request)
    {
        // Filtra staff e recursos disponíveis
        var availableStaff = staff.Where(s => s.IsAvailable).ToList();
        var availableResources = resources.Where(r => r.IsAvailable).ToList();

        if (!availableStaff.Any() || !availableResources.Any())
            return new List<ScheduledTask>();

        var tasks = new List<ScheduledTask>();
        var currentTime = request.StartDate;
        var endTime = request.EndDate;

        // Duração fixa por tarefa (4 horas)
        var taskDuration = TimeSpan.FromHours(4);

        // Gera tarefas combinando staff com recursos
        int maxTasks = Math.Min(availableStaff.Count, availableResources.Count);

        for (int i = 0; i < maxTasks; i++)
        {
            // Verifica se ainda há tempo para mais uma tarefa
            if (currentTime + taskDuration > endTime)
                break;

            var staffMember = availableStaff[i];
            var resource = availableResources[i];

            // Descrição baseada nas constraints (se existirem)
            var description = BuildTaskDescription(request.Constraints, staffMember, resource);

            tasks.Add(new ScheduledTask
            {
                TaskId = Guid.NewGuid().ToString(),
                ResourceId = resource.Id,
                StaffId = staffMember.Id,
                StartTime = currentTime,
                EndTime = currentTime + taskDuration,
                Description = description
            });

            // Avança para a próxima janela de tempo
            currentTime += taskDuration;

            // Quando todos os recursos foram usados, recomeça com nova janela de tempo
            if ((i + 1) % availableResources.Count == 0 && availableStaff.Count > availableResources.Count)
            {
                currentTime = request.StartDate.AddDays((i + 1) / availableResources.Count);
            }
        }

        return tasks;
    }

    private string BuildTaskDescription(
        Dictionary<string, object>? constraints,
        StaffDto staff,
        ResourceDto resource)
    {
        if (constraints == null || !constraints.Any())
        {
            return $"Operação com {staff.Name} usando {resource.Name}";
        }

        var parts = new List<string>();

        if (constraints.ContainsKey("operationType"))
            parts.Add($"Operação: {constraints["operationType"]}");

        if (constraints.ContainsKey("vesselVisitNotificationId"))
            parts.Add($"Navio: {constraints["vesselVisitNotificationId"]}");

        if (constraints.ContainsKey("dockId"))
            parts.Add($"Doca: {constraints["dockId"]}");

        parts.Add($"Staff: {staff.Name}");
        parts.Add($"Recurso: {resource.Name}");

        return string.Join(" | ", parts);
    }
}