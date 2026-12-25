using System;

static class StoryChecks
{
    static int checks;
    static void Check(bool value,string message)
    {
        if (!value) throw new Exception(message);
        checks++;
    }
    static void Main()
    {
        Check(Rules.Radius(.399f)==8 && Rules.Radius(.4f)==8 && Rules.Radius(2)==22,"Radius limits");
        Check(Math.Abs(Rules.Radius(.95f)-15)<.001f,"Linear radius");
        Check(!Rules.Heard(0,3,.2f,false,false,false),"Tap behind player");
        Check(!Rules.Heard(2,4,.399f,true,true,true) && Rules.Heard(2,8,.4f,false,false,false),"Sleeping threshold");
        Check(!Rules.Heard(3,4,1.5f,true,false,false),"Blocked path");
        Check(Rules.Heard(3,7,.2f,true,true,false) && !Rules.Heard(3,7,.2f,true,false,true) && Rules.Heard(3,22,1.5f,false,false,true),"Both wall solutions");
        Check(!Rules.Heard(3,22.1f,1.5f,true,true,true),"Maximum distance");
        Check(Rules.Focus(1.8f,.5f)<2 && float.IsInfinity(Rules.Focus(1,.49f)),"Focus boundaries");
        Check(Rules.Still(3.9f,.16f,.1f)==0 && Rules.Still(3.9f,.15f,.1f)==4,"Stick dead zone");
        Check(Rules.Lock(.5f,25,10,2.5f,true,.1f)>=.6f && Rules.Lock(.5f,25,10,2.51f,true,.1f)==0,"Hawk window");
        Check(Rules.Lock(.4f,24,0,1,true,.2f)==0 && Rules.Lock(.4f,45,11,1,true,.2f)==0,"Hawk aim");
        Check(!Rules.Resonates(0,1.3f,true,false) && Rules.Resonates(2,1.3f,true,true),"Rhythm assist");
        Check(!Rules.Resonates(3,1.9f,true,true) && Rules.Resonates(3,2,false,false),"Final hold");
        Story run=new Story();
        int areas=1;
        while (run.beat!=Beat.Credits)
        {
            Beat b=run.beat;
            int region=run.Region;
            Check(run.Valid(),"Invalid checkpoint: "+b);
            if (b==Beat.Flock)
            {
                Check(!run.Advance(b),"Early exit");
                foreach (int i in new[]{3,1,4,2,0}) Check(run.Recruit(i) && !run.Recruit(i),"Sheep once");
                Check(!run.Advance(b) && run.Count==5,"Omen required");
                run.omen=true;
            }
            if (b==Beat.Stones) Check(!run.Staff && !run.Stones,"Handover before stones");
            if (b==Beat.Boat) Check(run.Stones && !run.Staff,"Ship inventory");
            if (b==Beat.Map) Check(run.Language==100 && run.Funds==100,"Shop completion");
            if (b==Beat.Wind) { run.charges=3; Check(!run.Advance(b),"Wind early"); run.charges++; }
            if (b==Beat.Dig) { run.holes=5; Check(!run.Advance(b),"Robbery early"); run.holes++; }
            run.positioned=true;
            Check(run.Advance(b) && !run.Advance(b),"Stale callback: "+b);
            if (region!=run.Region) { areas++; Check(!run.positioned,"Position leaked: "+b); }
        }
        Check(run.Valid() && run.Epilogue && areas==8 && !run.Advance(Beat.Credits),"Credits");
        Story partial=new Story(); partial.beat=Beat.Wind; partial.sheep=31; partial.omen=true; partial.charges=2;
        Check(partial.Valid(),"Wind resonance is an autosavable checkpoint");
        partial.beat=Beat.Dunes; Check(!partial.Valid(),"Wind transformation is required");
        run.sheep=0; Check(!run.Valid(),"Malformed save");
        Console.WriteLine("PASS: {0} checks; {1} beats; {2} areas",checks,Enum.GetNames(typeof(Beat)).Length,areas);
    }
}
