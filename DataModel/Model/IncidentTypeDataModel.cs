using System;
using System.ComponentModel.DataAnnotations;

namespace DataModel.Model
{
    public class IncidentTypeDataModel
    {
        [Key]
        public Guid Id { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
    }
}

