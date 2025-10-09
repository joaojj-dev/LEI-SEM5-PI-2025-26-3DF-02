namespace Application.DTO.Dock;

/// <summary>
/// DTO para atualização de um dock existente no sistema
/// Contém os mesmos campos do CreateDockDto mas aplicados a um dock já registado
/// </summary>
public class UpdateDockDto
{
    /// <summary>
    /// Nome ou número do dock (obrigatório)
    /// Pode ser alterado para refletir mudanças organizacionais no porto
    /// </summary>
    public required string Name { get; set; }
    
    /// <summary>
    /// Localização específica do dock dentro do porto (obrigatório)
    /// Pode ser atualizada se houver reorganização física do porto
    /// </summary>
    public required string Location { get; set; }
    
    /// <summary>
    /// Comprimento do dock em metros (obrigatório, > 0)
    /// Pode ser alterado devido a obras de expansão ou modificação
    /// </summary>
    public double Length { get; set; }
    
    /// <summary>
    /// Profundidade do dock em metros (obrigatório, > 0)
    /// Pode ser atualizada após dragagens ou obras de aprofundamento
    /// </summary>
    public double Depth { get; set; }
    
    /// <summary>
    /// Calado máximo permitido em metros (obrigatório, > 0)
    /// Pode ser alterado com base em novas avaliações de segurança
    /// </summary>
    public double MaxDraft { get; set; }
    
    /// <summary>
    /// Lista de IDs dos tipos de embarcações permitidos (obrigatório, min 1)
    /// Pode ser modificada para refletir mudanças na política portuária
    /// </summary>
    public required List<int> AllowedVesselTypeIds { get; set; }
}
