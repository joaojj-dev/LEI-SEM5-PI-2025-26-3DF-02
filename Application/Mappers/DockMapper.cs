using Application.DTO.Dock;
using Application.Mappers;

namespace Application.Mappers;

/// <summary>
/// Mapper responsável por converter entidades Dock do domínio para DTOs da aplicação
/// Segue o padrão Mapper para separar as camadas Domain e Application
/// </summary>
public static class DockMapper
{
    /// <summary>
    /// Converte uma entidade Dock do domínio para um DTO da aplicação
    /// </summary>
    /// <param name="dock">Entidade Dock do domínio com value objects</param>
    /// <returns>DTO com propriedades simples para serialização JSON</returns>
    public static DockDto ToDto(Domain.Model.Dock.Dock dock)
    {
        return new DockDto
        {
            // Extrai o valor primitivo do value object DockId
            Id = dock.Id.Value,
            // Extrai o valor string do value object DockName
            Name = dock.Name.Name,
            // Extrai o valor string do value object DockLocation
            Location = dock.Location.Location,
            // Extrai o valor double do value object DockLength
            Length = dock.Length.Length,
            // Extrai o valor double do value object DockDepth
            Depth = dock.Depth.Depth,
            // Extrai o valor double do value object DockMaxDraft
            MaxDraft = dock.MaxDraft.MaxDraft,
            // Converte a lista de entidades VesselType para DTOs usando o VesselTypeMapper
            AllowedVesselTypes = dock.AllowedVesselTypes.AllowedTypes
                .Select(vt => VesselTypeMapper.ToDto(vt))
                .ToList(),
            // Extrai o valor DateTime do value object DockCreatedTime
            CreatedTime = dock.CreatedTime.CreatedTime,
            // Extrai o valor DateTime do value object DockUpdatedTime
            UpdatedTime = dock.UpdatedTime.UpdatedTime
        };
    }

    /// <summary>
    /// Converte uma coleção de entidades Dock do domínio para uma coleção de DTOs
    /// </summary>
    /// <param name="docks">Coleção de entidades Dock do domínio</param>
    /// <returns>Coleção de DTOs correspondentes</returns>
    public static IEnumerable<DockDto> ToDto(IEnumerable<Domain.Model.Dock.Dock> docks)
    {
        // Aplica a conversão ToDto a cada elemento da coleção
        return docks.Select(ToDto);
    }
}
