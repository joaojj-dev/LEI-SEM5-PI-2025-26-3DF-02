using DataModel.Model;
using DataModel.Mapper;
using Domain.Model.ComplementaryTaskCategory;
using Domain.IRepository;
using Microsoft.EntityFrameworkCore;

namespace DataModel.Repository
{
    public class ComplementaryTaskCategoryRepository : GenericRepository<ComplementaryTaskCategory>, IComplementaryTaskCategoryRepository
    {
        private readonly new AbsanteeContext _context;

        public ComplementaryTaskCategoryRepository(AbsanteeContext context) : base(context)
        {
            _context = context;
        }

        public async Task<List<ComplementaryTaskCategory>> GetAllAsync()
        {
            var dataModels = await _context.ComplementaryTaskCategories.ToListAsync();
            return dataModels.Select(ComplementaryTaskCategoryMapper.ToDomain).ToList();
        }

        public async Task<ComplementaryTaskCategory?> GetByIdAsync(ComplementaryTaskCategoryId id)
        {
            var dataModel = await _context.ComplementaryTaskCategories
                .FirstOrDefaultAsync(c => c.Id == id.Value);

            return dataModel != null ? ComplementaryTaskCategoryMapper.ToDomain(dataModel) : null;
        }

        public async Task<ComplementaryTaskCategory?> GetByCodeAsync(ComplementaryTaskCategoryCode code)
        {
            var dataModel = await _context.ComplementaryTaskCategories
                .FirstOrDefaultAsync(c => c.Code == code.Value);

            return dataModel != null ? ComplementaryTaskCategoryMapper.ToDomain(dataModel) : null;
        }

        public async Task<ComplementaryTaskCategory> AddAsync(ComplementaryTaskCategory category)
        {
            var dataModel = ComplementaryTaskCategoryMapper.ToDataModel(category);
            await _context.ComplementaryTaskCategories.AddAsync(dataModel);
            await _context.SaveChangesAsync(); // Saving here to get the ID generated
            category.SetId(new ComplementaryTaskCategoryId(dataModel.Id));
            return category;
        }

        public async Task<ComplementaryTaskCategory?> UpdateAsync(ComplementaryTaskCategory category)
        {
             var dataModel = await _context.ComplementaryTaskCategories
                .FirstOrDefaultAsync(c => c.Id == category.Id.Value);

            if (dataModel == null) return null;

            dataModel.Name = category.Name.Value;
            dataModel.Description = category.Description.Value;
            dataModel.DefaultDuration = category.DefaultDuration?.Value;

            _context.ComplementaryTaskCategories.Update(dataModel);
            await _context.SaveChangesAsync();
            return category;
        }

        public async Task<bool> DeleteAsync(ComplementaryTaskCategoryId id)
        {
            var dataModel = await _context.ComplementaryTaskCategories
                .FirstOrDefaultAsync(c => c.Id == id.Value);

            if (dataModel == null) return false;

            _context.ComplementaryTaskCategories.Remove(dataModel);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> ExistsByCodeAsync(string code)
        {
            return await _context.ComplementaryTaskCategories.AnyAsync(c => c.Code == code);
        }
    }
}

