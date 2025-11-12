using Planning.WebApi.Models;
using System.Net.Http;
using System.Text.Json;
using System.Text;

public class SchedulingAlgorithm : ISchedulingAlgorithm
{
    public List<ScheduledTask> Schedule(
        List<StaffDto> staff,
        List<ResourceDto> resources,
        PlanningRequest request)
    {
        // Validação básica
        if (request.Constraints == null ||
            !request.Constraints.ContainsKey("vesselVisitNotificationId") ||
            !request.Constraints.ContainsKey("dockId") ||
            !request.Constraints.ContainsKey("operationType"))
        {
            return new List<ScheduledTask>();
        }

        // Filtra staff e recursos disponíveis
        var availableStaff = staff.Where(s => s.IsAvailable).ToList();
        var availableResources = resources.Where(r => r.IsAvailable && r.Type == "Crane").ToList();

        if (!availableStaff.Any() || !availableResources.Any())
            return new List<ScheduledTask>(); // Não há staff ou grua disponível

        // Dados do navio e operação
        var dockId = request.Constraints["dockId"].ToString();
        var operationType = request.Constraints["operationType"].ToString();
        var vesselId = request.Constraints["vesselVisitNotificationId"].ToString();

        // Simula agendamento: um navio por doca, uma grua por operação, staff qualificado
        var tasks = new List<ScheduledTask>();
        var currentTime = request.StartDate;
        var endTime = request.EndDate;

        // Assume duração fixa por operação (exemplo: 4h)
        var taskDuration = TimeSpan.FromHours(4);

        int opCount = Math.Min(availableResources.Count, availableStaff.Count);

        for (int i = 0; i < opCount; i++)
        {
            if (currentTime + taskDuration > endTime)
                break;

            tasks.Add(new ScheduledTask
            {
                TaskId = Guid.NewGuid().ToString(),
                ResourceId = availableResources[i].Id,
                StaffId = availableStaff[i].Id,
                StartTime = currentTime,
                EndTime = currentTime + taskDuration,
                Description = $"Operação {operationType} para navio {vesselId} na doca {dockId}"
            });

            currentTime += taskDuration;
        }

        // Se não foi possível agendar todas as operações, pode avisar
        // (exemplo: tasks.Count < operações necessárias)

        return tasks;
    }
}