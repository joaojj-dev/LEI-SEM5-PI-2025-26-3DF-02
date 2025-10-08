namespace Application.DTO.Dock;

/// <summary>
/// DTO para criação de um novo dock no sistema
/// Contém os dados mínimos necessários fornecidos pelo Port Authority Officer
/// </summary>
public class CreateDockDto
{
    /// <summary>
    /// Nome ou número do dock (obrigatório)
    /// Deve ser único e identificativo no contexto do porto
    /// </summary>
    public required string Name { get; set; }
    
    /// <summary>
    /// Localização específica do dock dentro do porto (obrigatório)
    /// Ex: "Cais Norte", "Terminal A", "Berço 5"
    /// </summary>
    public required string Location { get; set; }
    
    /// <summary>
    /// Comprimento do dock em metros (obrigatório, > 0)
    /// Determina o tamanho máximo das embarcações que podem atracar
    /// </summary>
    public double Length { get; set; }
    
    /// <summary>
    /// Profundidade do dock em metros (obrigatório, > 0)
    /// Importante para determinar a acessibilidade das embarcações
    /// </summary>
    public double Depth { get; set; }
    
    /// <summary>
    /// Calado máximo permitido em metros (obrigatório, > 0)
    /// Limitação física crítica para a segurança das operações portuárias
    /// </summary>
    public double MaxDraft { get; set; }
    
    /// <summary>
    /// Lista de IDs dos tipos de embarcações permitidos (obrigatório, min 1)
    /// Determina quais tipos de navios podem usar este dock
    /// </summary>
    public required List<int> AllowedVesselTypeIds { get; set; }
}
