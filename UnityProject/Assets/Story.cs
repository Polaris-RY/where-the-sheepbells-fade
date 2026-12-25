using System;

// Checkpoints are stable exploration states. Never serialize a camera cut or a held input.
public enum Beat
{
    Wake, Book, Dream, Staff, Flock, Gate,
    Pen, Exchange, Oracle, Bench, Farewell, Stones, Boat,
    Purse, Sword, Steps, Candy, Shop, Cups, Rack, Bottle, Tea, Lamp, Map, Caravan,
    Scholar, Fire, Oasis, Well, Water, Promise, Hawks, Elders, Knight,
    Cliff, Wind, Dunes, Dig, Treasure, Coin, Home, Credits
}

[Serializable]
public class Story
{
    public Beat beat;
    public int sheep;
    public bool omen, table, bakery, window, oilGarden, readBook, portrait;
    public int charges, holes, throws;
    public float x, y, z, yaw;
    public bool positioned;

    public int Chapter { get { return beat < Beat.Pen ? 1 : beat < Beat.Purse ? 2 : beat < Beat.Scholar ? 3 : beat < Beat.Cliff ? 4 : 5; } }
    public bool Staff { get { return beat >= Beat.Flock && beat <= Beat.Farewell; } }
    public bool Stones { get { return beat >= Beat.Boat; } }
    public bool Epilogue { get { return beat >= Beat.Treasure; } }
    public int Region
    {
        get
        {
            if (Epilogue) return 8;
            if (beat >= Beat.Dunes) return 7;
            if (beat >= Beat.Cliff) return 6;
            if (beat >= Beat.Well) return 5;
            return Chapter;
        }
    }
    public int Language { get { return beat < Beat.Rack ? 0 : beat < Beat.Tea ? 40 : beat < Beat.Lamp ? 70 : 100; } }
    public int Funds { get { return beat < Beat.Bottle ? 0 : beat < Beat.Lamp ? 40 : 100; } }
    public int Count
    {
        get { int n = 0; for (int i=0; i<5; i++) if (Has(i)) n++; return n; }
    }
    public bool Has(int i) { return (sheep & (1 << i)) != 0; }
    public bool Valid()
    {
        if (!Enum.IsDefined(typeof(Beat),beat) || sheep<0 || sheep>31 || charges<0 || holes<0) return false;
        if (beat>Beat.Flock && (!omen || Count!=5)) return false;
        if (beat<Beat.Wind ? charges!=0 : beat==Beat.Wind ? charges>3 : charges!=4) return false;
        if (beat<Beat.Dig ? holes!=0 : beat==Beat.Dig ? holes>6 : holes!=6) return false;
        return !positioned || (y>=-.5f && y<8 && !float.IsNaN(x+z+yaw) && !float.IsInfinity(x+z+yaw));
    }
    public bool Recruit(int i)
    {
        if (beat != Beat.Flock || i < 0 || i >= 5 || Has(i)) return false;
        sheep |= 1 << i;
        return true;
    }
    public bool Advance(Beat expected)
    {
        if (beat != expected || beat == Beat.Credits) return false;
        if (beat == Beat.Flock && (!omen || Count != 5)) return false;
        if (beat == Beat.Wind && charges != 4) return false;
        if (beat == Beat.Dig && holes != 6) return false;
        int old = Region;
        beat++;
        if (old != Region) positioned = false;
        return true;
    }
}

public static class Rules
{
    public static float Radius(float seconds) { return 8 + 14 * Math.Max(0, Math.Min(1, (seconds - .4f) / 1.1f)); }
    public static bool Heard(int id, float distance, float seconds, bool visible, bool gap, bool hill)
    {
        bool strong = seconds >= .4f;
        if (distance > Radius(seconds)) return false;
        if (id == 3) return gap || (hill && strong && seconds>=.4f);
        if (id == 2) return strong;
        return strong || (!strong && visible);
    }
    public static float Focus(float distance, float dot)
    {
        return distance > 1.8f || dot < .5f ? float.PositiveInfinity : .7f * distance / 1.8f + .3f * (1-dot) * 2;
    }
    public static float Still(float elapsed, float input, float dt) { return input > .15f ? 0 : elapsed + dt; }
    public static float Lock(float elapsed, float pitch, float angle, float phase, bool held, float dt)
    {
        return held && pitch >= 25 && angle <= 10 && phase >= 0 && phase <= 2.5f ? elapsed + dt : 0;
    }
    public static bool Resonates(int stage, float held, bool released, bool assist)
    {
        return stage == 3 ? held >= 2 : released && Math.Abs(held - 1.6f) <= (assist ? .45f : .25f);
    }
}
