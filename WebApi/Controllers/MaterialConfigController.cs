using Application.DTO.Materials;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers
{
    /// <summary>
    /// US 3.3.4: Material and texture configuration for 3D models
    /// </summary>
    [Route("api/materials")]
    [ApiController]
    [Authorize(Policy = "AllRoles")]
    public class MaterialConfigController : ControllerBase
    {
        private readonly ILogger<MaterialConfigController> _logger;

        public MaterialConfigController(ILogger<MaterialConfigController> logger)
        {
            _logger = logger;
        }

        /// <summary>
        /// Get material configuration for a specific object type
        /// </summary>
        [HttpGet("{objectType}")]
        public IActionResult GetMaterialConfig(string objectType)
        {
            _logger.LogInformation($"Getting material config for object type: {objectType}");

            try
            {
                var config = GetDefaultMaterialConfig(objectType);
                return Ok(config);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error getting material config for {objectType}");
                return BadRequest(new { error = ex.Message });
            }
        }

        /// <summary>
        /// Get material configuration for a specific object instance
        /// </summary>
        [HttpGet("{objectType}/{objectId}")]
        public IActionResult GetMaterialConfigById(string objectType, string objectId)
        {
            _logger.LogInformation($"Getting material config for {objectType} with id: {objectId}");

            try
            {
                // In a real implementation, this would query a database for custom materials
                // For now, we return the default configuration
                var config = GetDefaultMaterialConfig(objectType);
                config.ObjectId = objectId;
                return Ok(config);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error getting material config for {objectType}/{objectId}");
                return BadRequest(new { error = ex.Message });
            }
        }

        /// <summary>
        /// Default material configurations for each object type
        /// These ensure distinct visual styling per object category
        /// </summary>
        private ObjectMaterialConfigDto GetDefaultMaterialConfig(string objectType)
        {
            return objectType.ToLower() switch
            {
                "dock" => new ObjectMaterialConfigDto
                {
                    ObjectType = "dock",
                    Materials = new Dictionary<string, MaterialConfigDto>
                    {
                        ["platform"] = new MaterialConfigDto
                        {
                            Type = "standard",
                            Color = "#5c3317",
                            Roughness = 0.8,
                            Metalness = 0.1,
                            Textures = new TextureMapConfigDto
                            {
                                // In production, these would be actual texture URLs
                                // For now, the frontend will use procedural textures
                            }
                        },
                        ["pillar"] = new MaterialConfigDto
                        {
                            Type = "standard",
                            Color = "#3d2817",
                            Roughness = 0.9,
                            Metalness = 0.1
                        },
                        ["guideLine"] = new MaterialConfigDto
                        {
                            Type = "standard",
                            Color = "#ffcc00",
                            Roughness = 0.3,
                            Metalness = 0.6
                        },
                        ["bollard"] = new MaterialConfigDto
                        {
                            Type = "standard",
                            Color = "#444444",
                            Roughness = 0.7,
                            Metalness = 0.9
                        }
                    }
                },

                "storagearea" => new ObjectMaterialConfigDto
                {
                    ObjectType = "storageArea",
                    Materials = new Dictionary<string, MaterialConfigDto>
                    {
                        ["walls"] = new MaterialConfigDto
                        {
                            Type = "standard",
                            Color = "#7c7c7c",
                            Roughness = 0.6,
                            Metalness = 0.4,
                            Textures = new TextureMapConfigDto
                            {
                                // Procedural metal texture with bump map
                            }
                        },
                        ["roof"] = new MaterialConfigDto
                        {
                            Type = "standard",
                            Color = "#8b0000",
                            Roughness = 0.7,
                            Metalness = 0.2
                        },
                        ["door"] = new MaterialConfigDto
                        {
                            Type = "standard",
                            Color = "#3d2817",
                            Roughness = 0.8,
                            Metalness = 0.1
                        },
                        ["window"] = new MaterialConfigDto
                        {
                            Type = "standard",
                            Color = "#87ceeb",
                            Roughness = 0.1,
                            Metalness = 0.9,
                            Transparent = true,
                            Opacity = 0.6
                        }
                    }
                },

                "vessel" => new ObjectMaterialConfigDto
                {
                    ObjectType = "vessel",
                    Materials = new Dictionary<string, MaterialConfigDto>
                    {
                        ["hull"] = new MaterialConfigDto
                        {
                            Type = "standard",
                            Color = "#2c3e50",
                            Roughness = 0.6,
                            Metalness = 0.8
                        },
                        ["deck"] = new MaterialConfigDto
                        {
                            Type = "standard",
                            Color = "#95a5a6",
                            Roughness = 0.7,
                            Metalness = 0.3
                        },
                        ["cabin"] = new MaterialConfigDto
                        {
                            Type = "standard",
                            Color = "#ecf0f1",
                            Roughness = 0.5,
                            Metalness = 0.2
                        }
                    }
                },

                "crane" => new ObjectMaterialConfigDto
                {
                    ObjectType = "crane",
                    Materials = new Dictionary<string, MaterialConfigDto>
                    {
                        ["structure"] = new MaterialConfigDto
                        {
                            Type = "standard",
                            Color = "#ff6b00",
                            Roughness = 0.5,
                            Metalness = 0.7
                        },
                        ["cable"] = new MaterialConfigDto
                        {
                            Type = "standard",
                            Color = "#333333",
                            Roughness = 0.4,
                            Metalness = 0.9
                        },
                        ["hook"] = new MaterialConfigDto
                        {
                            Type = "standard",
                            Color = "#ffff00",
                            Roughness = 0.3,
                            Metalness = 0.8
                        }
                    }
                },

                _ => new ObjectMaterialConfigDto
                {
                    ObjectType = objectType,
                    Materials = new Dictionary<string, MaterialConfigDto>
                    {
                        ["default"] = new MaterialConfigDto
                        {
                            Type = "standard",
                            Color = "#cccccc",
                            Roughness = 0.5,
                            Metalness = 0.5
                        }
                    }
                }
            };
        }
    }
}

