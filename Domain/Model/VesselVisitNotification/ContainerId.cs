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

    
    private bool ValidateCheckDigit(string containerId)
    {
        var letterValues = new Dictionary<char, int>
        {
            {'A',10}, {'B',12}, {'C',13}, {'D',14}, {'E',15}, {'F',16}, {'G',17}, {'H',18}, 
            {'J',20}, {'K',21}, {'L',23}, {'M',24}, {'N',25}, {'P',27}, {'Q',28}, {'R',29}, 
            {'S',30}, {'T',31}, {'U',32}, {'V',34}, {'W',35}, {'X',36}, {'Y',37}, {'Z',38}
        };

        int sum = 0;

        for (int i = 0; i < 10; i++)
        {
            int value = char.IsLetter(containerId[i])
                ? letterValues[containerId[i]]
                : containerId[i] - '0';

            sum += value * (1 << i);
        }

        int calculatedCheckDigit = (sum % 11) % 10;
        int providedCheckDigit = containerId[10] - '0';
        
        // DEBUG: Log para verificar o cálculo
        if (calculatedCheckDigit != providedCheckDigit)
        {
            Console.WriteLine($"DEBUG ContainerId validation failed for '{containerId}':");
            Console.WriteLine($"  Sum: {sum}");
            Console.WriteLine($"  Calculated check digit: {calculatedCheckDigit}");
            Console.WriteLine($"  Provided check digit: {providedCheckDigit}");
        }
        
        return calculatedCheckDigit == providedCheckDigit;
    }

    // Returns the container ID value as string
    public override string ToString() => Value;

    // Compares two ContainerId instances for equality based on their values
    public override bool Equals(object? obj) =>
        obj is ContainerId other && Value == other.Value;

    // Returns hash code based on the container ID value
    public override int GetHashCode() => Value.GetHashCode();
}
