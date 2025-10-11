using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DataModel.Model;

/// <summary>
/// Modelo de dados para Dock na base de dados
/// Representa a estrutura da tabela Docks com auto-incremento de ID
/// </summary>
public class DockDataModel
{
    /// <summary>
    /// Chave primária do dock com auto-incremento
    /// </summary>
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public int Id { get; set; }
    
    /// <summary>
    /// Nome ou número do dock
    /// </summary>
    [Required]
    [MaxLength(100)]
    public required string Name { get; set; }
    
    /// <summary>
    /// Localização do dock dentro do porto
    /// </summary>
    [Required]
    [MaxLength(200)]
    public required string Location { get; set; }
    
    /// <summary>
    /// Comprimento do dock em metros
    /// </summary>
    [Required]
    public double Length { get; set; }
    
    /// <summary>
    /// Profundidade do dock em metros
    /// </summary>
    [Required]
    public double Depth { get; set; }
    
    /// <summary>
    /// Calado máximo permitido em metros
    /// </summary>
    [Required]
    public double MaxDraft { get; set; }
    
    /// <summary>
    /// IDs dos tipos de embarcações permitidos (armazenados como JSON ou string separada por vírgulas)
    /// </summary>
    [Required]
    public required string AllowedVesselTypeIds { get; set; }
    
    /// <summary>
    /// Data e hora de criação do dock
    /// </summary>
    [Required]
    public DateTime CreatedTime { get; set; }
    
    /// <summary>
    /// Data e hora da última atualização
    /// </summary>
    [Required]
    public DateTime UpdatedTime { get; set; }
}
