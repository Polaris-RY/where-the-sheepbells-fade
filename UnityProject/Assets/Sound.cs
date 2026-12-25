using System.Collections.Generic;
using UnityEngine;

public partial class Journey
{
    const int Rate=24000;
    AudioSource air,fx;
    AudioLowPassFilter filter;
    readonly Dictionary<int,AudioClip> clips=new Dictionary<int,AudioClip>();
    float nextChime;
    AudioClip Clip(int start,int end,float duration)
    {
        int key=(start*313+end)*997+Mathf.RoundToInt(100*duration);
        AudioClip clip;
        if (clips.TryGetValue(key,out clip)) return clip;
        float[] samples=new float[(int)(Rate*duration)];
        float phase=0,noise=0;
        System.Random random=new System.Random(start);
        for (int i=0;i<samples.Length;i++)
        {
            float t=(float)i/samples.Length;
            if (start==0)
            {
                noise=.975f*noise+.025f*((float)random.NextDouble()*2-1);
                samples[i]=noise*(1+.38f*Mathf.Sin(t*6*Mathf.PI));
            }
            else
            {
                phase+=Mathf.Lerp(start,end,t)*2*Mathf.PI/Rate;
                samples[i]=Mathf.Sin(phase)*Mathf.Min(1,t*20)*Mathf.Pow(1-t,2);
            }
        }
        clip=AudioClip.Create("Windbell",samples.Length,1,Rate,false); clip.SetData(samples,0);
        clips.Add(key,clip); return clip;
    }
    void InitSound()
    {
        air=gameObject.AddComponent<AudioSource>(); air.loop=true; air.volume=.25f; air.clip=Clip(0,0,5); air.Play();
        filter=gameObject.AddComponent<AudioLowPassFilter>();
        fx=new GameObject("Foley").AddComponent<AudioSource>(); fx.transform.parent=transform;
    }
    void Tone(int start,float duration,float volume=.2f,int end=0,float delay=0)
    {
        AudioClip clip=Clip(start,end==0?start:end,duration);
        if (delay>0) StartCoroutine(Delayed(clip,delay,volume)); else fx.PlayOneShot(clip,volume);
    }
    System.Collections.IEnumerator Delayed(AudioClip clip,float delay,float volume)
    {
        yield return new WaitForSeconds(delay); fx.PlayOneShot(clip,volume);
    }
    void StepSound()
    {
        if (story.Region==1 && pos.z>8) Tone(107,.09f,.07f,60);
        else if (story.Region>=4) Tone(86,.15f,.06f,43);
        else Tone(176,.12f,.09f,77);
    }
    void UpdateSound()
    {
        filter.cutoffFrequency=Mathf.Lerp(12000,530,omen);
        air.pitch=mode==Mode.Flight?(sprint?1.95f:1.32f):1;
        air.volume=reading || mode==Mode.Dream || mode==Mode.Oath?.07f:mode==Mode.Flight?.82f:.27f+omen*.24f;
        if (clock>=nextChime)
        {
            if (mode==Mode.Still) { Tone(84,.21f,.48f,48); nextChime=clock+.5f+progress*.125f; }
            else if (omen>.6f) { Tone(1174,1,.085f); nextChime=clock+1.8f; }
            else if (story.Region==1 && story.Count>0)
            {
                Tone(785,.64f,.07f); if (story.Count>=3) Tone(523,.75f,.06f,523,.21f);
                if (story.Count==5) Tone(1047,1,.05f,1047,.44f); nextChime=clock+5.2f;
            }
        }
    }
    void ReleaseMedia()
    {
        foreach (AudioClip clip in clips.Values) Destroy(clip);
        if (font) Destroy(font);
        if (dust) Destroy(dust);
    }
}
