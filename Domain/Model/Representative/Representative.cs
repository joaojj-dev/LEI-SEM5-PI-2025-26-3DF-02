namespace Domain.Model
{
    public class Representative
    {
        public long Id { get; set; }
        public Name Name { get; set; }
        public CitizenId CitizenId { get; set; }
        public Nationality Nationality { get; set; }
        public Email Email { get; set; }
        public Phone Phone { get; set; }
        public bool IsActive { get; set; }
    }
}
