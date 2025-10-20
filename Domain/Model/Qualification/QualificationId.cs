﻿namespace Domain.Model.Qualification;

// Value object representing the unique identifier of a qualification
public class QualificationId
{
    // Numeric value of the identifier
    public int Value { get; private set; }

    // Constructor for creating new qualification (ID assigned by database)
    public QualificationId()
    {
        // Will be set by database (e.g.: auto-increment)
        Value = 0;
    }

    // Constructor that receives a specific ID
    public QualificationId(int id)
    {
        if (id <= 0)
            throw new ArgumentException("QualificationId must be a positive integer.", nameof(id));
        Value = id;
    }

    public override string ToString() => Value.ToString();

    public override bool Equals(object? obj)
    {
        return obj is QualificationId other && Value == other.Value;
    }

    public override int GetHashCode() => Value.GetHashCode();
}