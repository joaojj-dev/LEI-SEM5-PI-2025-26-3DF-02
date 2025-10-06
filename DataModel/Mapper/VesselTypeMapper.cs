using DataModel.Model;
using Domain.Model.VesselType;

namespace DataModel.Mapper
{
    public static class VesselTypeMapper
    {
        public static VesselType ToDomain(VesselTypeDataModel dataModel)
        {
            var vesselType = new VesselType(
                new VesselTypeName(dataModel.Name),
                new VesselTypeDescription(dataModel.Description),
                new Capacity(dataModel.Capacity),
                new MaxRows(dataModel.MaxNumberOfRows),
                new MaxBays(dataModel.MaxNumberOfBays),
                new MaxTiers(dataModel.MaxNumberOfTiers),
                new Size(dataModel.Size),
                new MinDockLength(dataModel.MinDockLength),
                new MaxSTSNumber(dataModel.MaxSTSNumber),
                new VolumeOfContainers(dataModel.VolumeOfContainers),
                new MaxTEUCapacity(dataModel.MaxTEUCapacity)
            );
            
            // Set the ID from database
            vesselType.SetId(new VesselTypeId(dataModel.Id));
            return vesselType;
        }

        public static VesselTypeDataModel ToDataModel(VesselType domain)
        {
            return new VesselTypeDataModel
            {
                Id = domain.Id?.Value ?? 0, // If Id is null, let EF generate it (use 0 as default)
                Name = domain.Name.Value,
                Description = domain.Description.Value,
                Capacity = domain.Capacity.Value,
                MaxNumberOfRows = domain.MaxNumberOfRows.Value,
                MaxNumberOfBays = domain.MaxNumberOfBays.Value,
                MaxNumberOfTiers = domain.MaxNumberOfTiers.Value,
                Size = domain.Size.Value,
                MinDockLength = domain.MinDockLength.Value,
                MaxSTSNumber = domain.MaxSTSNumber.Value,
                VolumeOfContainers = domain.VolumeOfContainers.Value,
                MaxTEUCapacity = domain.MaxTEUCapacity.Value
            };
        }
    }
}