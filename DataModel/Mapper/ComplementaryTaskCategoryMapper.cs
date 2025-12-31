using DataModel.Model;
using Domain.Model.ComplementaryTaskCategory;

namespace DataModel.Mapper
{
    public static class ComplementaryTaskCategoryMapper
    {
        public static ComplementaryTaskCategory ToDomain(ComplementaryTaskCategoryDataModel dataModel)
        {
            var category = new ComplementaryTaskCategory(
                new ComplementaryTaskCategoryCode(dataModel.Code),
                new ComplementaryTaskCategoryName(dataModel.Name),
                new ComplementaryTaskCategoryDescription(dataModel.Description),
                dataModel.DefaultDuration.HasValue ? new ComplementaryTaskCategoryDuration(dataModel.DefaultDuration.Value) : null
            );
            
            category.SetId(new ComplementaryTaskCategoryId(dataModel.Id));
            return category;
        }

        public static ComplementaryTaskCategoryDataModel ToDataModel(ComplementaryTaskCategory domain)
        {
            return new ComplementaryTaskCategoryDataModel
            {
                Id = domain.Id != null ? domain.Id.Value : 0,
                Code = domain.Code.Value,
                Name = domain.Name.Value,
                Description = domain.Description.Value,
                DefaultDuration = domain.DefaultDuration?.Value
            };
        }
    }
}

