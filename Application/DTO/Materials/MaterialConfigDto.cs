namespace Application.DTO.Materials
{
    public class TextureMapConfigDto
    {
        public string? ColorMap { get; set; }
        public string? RoughnessMap { get; set; }
        public string? BumpMap { get; set; }
        public string? NormalMap { get; set; }
    }

    public class MaterialConfigDto
    {
        public string Type { get; set; } = "standard"; // standard, basic, phong, physical
        public string? Color { get; set; }
        public double? Roughness { get; set; }
        public double? Metalness { get; set; }
        public string? Emissive { get; set; }
        public double? EmissiveIntensity { get; set; }
        public bool? Transparent { get; set; }
        public double? Opacity { get; set; }
        public TextureMapConfigDto? Textures { get; set; }
    }

    public class ObjectMaterialConfigDto
    {
        public string ObjectType { get; set; } = default!; // dock, vessel, storageArea, crane
        public string? ObjectId { get; set; }
        public Dictionary<string, MaterialConfigDto> Materials { get; set; } = new();
    }
}

