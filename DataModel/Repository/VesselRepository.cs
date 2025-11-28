using DataModel.Model;
using DataModel.Mapper;
using Domain.Model.Vessel;
using Domain.IRepository;
using Microsoft.EntityFrameworkCore;

namespace DataModel.Repository
{
    public class VesselRepository : IVesselRepository
    {
        private readonly AbsanteeContext _context;

        public VesselRepository(AbsanteeContext context)
        {
            _context = context;
        }

        public async Task RegisterVessel(Vessel vessel)
        {
            var vesselDataModel = VesselMapper.ToDataModel(vessel);
            _context.Vessels.Add(vesselDataModel);
            await _context.SaveChangesAsync();
            typeof(Vessel)
                .GetProperty("Id", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Public)
                ?.SetValue(vessel, vesselDataModel.Id);
        }

        public async Task<Vessel?> UpdateVessel(Vessel vessel)
        {
            var existing = await _context.Vessels
                .Include(v => v.VesselType)
                .FirstOrDefaultAsync(v => v.Id == vessel.Id);

            if (existing == null) return null;

            // Converter Value Objects para strings antes de persistir
            existing.ImoNumber = vessel.ImoNumber.ToString();
            existing.Name = vessel.Name.ToString();
            existing.VesselTypeId = vessel.VesselType.Id!.Value;
            existing.Operator = vessel.Operator.ToString();

            await _context.SaveChangesAsync();
            return VesselMapper.ToDomain(existing);
        }

        public async Task<List<Vessel>> SearchVessels(string? imo, string? name, string? operatorName)
        {
            var query = _context.Vessels.Include(v => v.VesselType).AsQueryable();

            if (!string.IsNullOrEmpty(imo))
                query = query.Where(v => v.ImoNumber.Contains(imo));
            if (!string.IsNullOrEmpty(name))
                query = query.Where(v => v.Name.Contains(name));
            if (!string.IsNullOrEmpty(operatorName))
                query = query.Where(v => v.Operator.Contains(operatorName));

            var result = await query.ToListAsync();
            return result.Select(VesselMapper.ToDomain).ToList();
        }

        public async Task<Vessel?> GetVesselById(int vesselId)
        {
            var vesselDataModel = await _context.Vessels
                .Include(v => v.VesselType)
                .FirstOrDefaultAsync(v => v.Id == vesselId);

            return vesselDataModel == null ? null : VesselMapper.ToDomain(vesselDataModel);
        }

        public async Task<bool> DeleteVessel(int vesselId)
        {
            var vesselDataModel = await _context.Vessels
                .FirstOrDefaultAsync(v => v.Id == vesselId);

            if (vesselDataModel == null)
            {
                return false;
            }

            _context.Vessels.Remove(vesselDataModel);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
