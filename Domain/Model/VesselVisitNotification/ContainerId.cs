namespace Domain.Model.VesselVisitNotification;

public class ContainerId
{
    // Stores the validated container ID value
    public string Value { get; private set; }

    // Constructor validates and initializes the container ID
    public ContainerId(string value)
    {
        // Reject null, empty, or whitespace values
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Container ID cannot be empty", nameof(value));

        // Validate against ISO 6346:2022 standard
        if (!IsValidIso6346(value))
            throw new ArgumentException($"Container ID '{value}' does not comply with ISO 6346:2022 standard", nameof(value));

        // Store as uppercase for consistency
        Value = value.ToUpperInvariant();
    }

    // Validates the container ID format according to ISO 6346:2022
    private bool IsValidIso6346(string containerId)
    {
        // ISO 6346 requires exactly 11 characters
        if (containerId.Length != 11)
            return false;

        // First 4 characters must be letters (owner code + equipment category identifier)
        if (!char.IsLetter(containerId[0]) || !char.IsLetter(containerId[1]) ||
            !char.IsLetter(containerId[2]) || !char.IsLetter(containerId[3]))
            return false;

        // Characters 5-10 must be digits (serial number)
        for (int i = 4; i < 10; i++)
        {
            if (!char.IsDigit(containerId[i]))
                return false;
        }

        // 11th character must be a digit (check digit)
        if (!char.IsDigit(containerId[10]))
            return false;

        // Validate the check digit calculation
        return ValidateCheckDigit(containerId);
    }

    // Calculates and validates the check digit using ISO 6346 algorithm
    private bool ValidateCheckDigit(string containerId)
    {
        int sum = 0;
        
        // Process first 10 characters
        for (int i = 0; i < 10; i++)
        {
            // Convert letters to numeric values (A=10, B=12, C=13, etc.)
            // Convert digits to their numeric value (0=0, 1=1, etc.)
            int value = char.IsLetter(containerId[i])
                ? containerId[i] - 'A' + 10
                : containerId[i] - '0';
            
            // Multiply by position weight (2^i) and add to sum
            sum += value * (int)Math.Pow(2, i);
        }

        // Calculate check digit: (sum mod 11) mod 10
        int checkDigit = (sum % 11) % 10;
        
        // Compare calculated check digit with provided check digit
        return checkDigit == (containerId[10] - '0');
    }

    // Returns the container ID value as string
    public override string ToString() => Value;

    // Compares two ContainerId instances for equality based on their values
    public override bool Equals(object? obj) =>
        obj is ContainerId other && Value == other.Value;

    // Returns hash code based on the container ID value
    public override int GetHashCode() => Value.GetHashCode();
}
