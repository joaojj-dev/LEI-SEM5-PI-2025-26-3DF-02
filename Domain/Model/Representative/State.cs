namespace Domain.Model.Representative;

public class State
{
    public bool Value { get; private set; }

    public State(bool value)
    {
        Value = value;
    }

    public static implicit operator bool(State state) => state?.Value ?? false;
    
    public static implicit operator State(bool value) => new State(value);

    public static State Active() => new State(true);
    public static State Inactive() => new State(false);
}