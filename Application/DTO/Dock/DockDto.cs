using Application.DTO.VesselType;

namespace Application.DTO.Dock;

/// <summary>
/// DTO (Data Transfer Object) que representa um Dock para transferência de dados entre camadas
/// Contém todas as informações de um dock em formato serializable para APIs REST
/// </summary>
public class DockDto
{
    /// <summary>
    /// Identificador único do dock no sistema
    /// </summary>
    public int Id { get; set; }
    
    /// <summary>
    /// Nome ou número do dock para identificação no porto
    /// </summary>
    public required string Name { get; set; }
    
    /// <summary>
    /// Localização específica do dock dentro do porto
    /// </summary>
    public required string Location { get; set; }
    
    /// <summary>
    /// Comprimento do dock em metros
    /// </summary>
    public double Length { get; set; }
    
    /// <summary>
    /// Profundidade do dock em metros
    /// </summary>
    public double Depth { get; set; }
    
    /// <summary>
    /// Calado máximo permitido no dock em metros
    /// </summary>
    public double MaxDraft { get; set; }
    
    /// <summary>
    /// Lista de tipos de embarcações permitidos para atracar neste dock
    /// </summary>
    public required List<VesselTypeDto> AllowedVesselTypes { get; set; }
    
    /// <summary>
    /// Data e hora de criação do registo do dock
    /// </summary>
    public DateTime CreatedTime { get; set; }
    
    /// <summary>
    /// Data e hora da última atualização do registo do dock
    /// </summary>
    public DateTime UpdatedTime { get; set; }
}
