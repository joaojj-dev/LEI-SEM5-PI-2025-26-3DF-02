namespace Domain.Model.Dock;

// Agregado Dock que representa uma doca no domínio
public class Dock
{
    // Identificador único da doca (value object)
    public required DockId Id { get; set; }
    
    // Nome/Número da doca (value object)
    public required DockName Name { get; set; }
    
    // Localização da doca dentro do porto (value object)
    public required DockLocation Location { get; set; }
    
    // Comprimento físico da doca em metros (value object)
    public required DockLength Length { get; set; }
    
    // Profundidade de água na doca em metros (value object)
    public required DockDepth Depth { get; set; }
    
    // Calado máximo permitido na doca em metros (value object)
    public required DockMaxDraft MaxDraft { get; set; }
    
    // Tipos de navio permitidos para acostar nesta doca (value object)
    public required AllowedVesselTypes AllowedVesselTypes { get; set; }
    
    // Data/hora de criação da doca (value object)
    public required DockCreatedTime CreatedTime { get; set; }
    
    // Data/hora da última atualização da doca (value object)
    public required DockUpdatedTime UpdatedTime { get; set; }
}