namespace Domain.Model.Organization;

public class IdSAO
{
    
    public String Id { get; set; }

    public IdSAO(String id)
    {
        if (string.IsNullOrWhiteSpace(id))
        {
            throw new ArgumentException("SAO Id cannot be null or empty.", nameof(id));
        }
        
        Id = id;
    }
    
}