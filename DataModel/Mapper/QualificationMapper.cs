using Domain.Model.Qualification;
using DataModel.Model;

namespace DataModel.Mapper;

// Mapper for conversion between Qualification domain entities and QualificationDataModel database models
public static class QualificationMapper
{
    // Converts QualificationDataModel to Qualification domain entity
    public static Qualification ToDomain(QualificationDataModel dataModel)
    {
        // Use the public constructor to create the qualification with all value objects
        var qualification = new Qualification(
            new QualificationId(dataModel.Id),
            new QualificationCode(dataModel.Code),
            new QualificationName(dataModel.Name),
            new QualificationDescription(dataModel.Description ?? string.Empty)
        );
        
        return qualification;
    }

    // Converts Qualification domain entity to QualificationDataModel (for new qualifications)
    public static QualificationDataModel ToDataModelForCreate(Qualification qualification)
    {
        return new QualificationDataModel
        {
            // Don't set Id - let database auto-increment handle it starting from 1
            Code = qualification.Code.Code,
            Name = qualification.Name.Name,
            Description = qualification.Description.Description,
            CreatedTime = qualification.CreatedTime.CreatedTime,
            UpdatedTime = qualification.UpdatedTime.UpdatedTime
        };
    }

    // Converts Qualification domain entity to QualificationDataModel (for updates)
    public static QualificationDataModel ToDataModel(Qualification qualification)
    {
        return new QualificationDataModel
        {
            Id = qualification.Id.Value, // Include ID for existing qualifications
            Code = qualification.Code.Code,
            Name = qualification.Name.Name,
            Description = qualification.Description.Description,
            CreatedTime = qualification.CreatedTime.CreatedTime,
            UpdatedTime = qualification.UpdatedTime.UpdatedTime
        };
    }

    // Updates an existing QualificationDataModel in-place from the domain entity
    public static void UpdateDataModel(QualificationDataModel existing, Qualification qualification)
    {
        // Don't overwrite the Id
        existing.Code = qualification.Code.Code;
        existing.Name = qualification.Name.Name;
        existing.Description = qualification.Description.Description;
        // Keep original CreatedTime, update the UpdatedTime
        // If qualification.CreatedTime differs and you want to persist it, uncomment next line
        // existing.CreatedTime = qualification.CreatedTime.CreatedTime;
        existing.UpdatedTime = qualification.UpdatedTime.UpdatedTime;
    }
}
