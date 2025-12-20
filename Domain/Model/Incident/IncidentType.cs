using System;

namespace Domain.Model.Incident
{
    public class IncidentType
    {
        public Guid Id { get; private set; }
        public string Name { get; private set; }
        public string Description { get; private set; }

        public IncidentType(string name, string description)
        {
            Id = Guid.NewGuid();
            Name = name;
            Description = description;
        }

        // Constructor for ORM
        protected IncidentType() { }
    }
}

