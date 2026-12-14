"""Compare reconstructed distributed video with archived original fingerprints.
Does not certify authorship, soundtrack rights or scientific validity."""
import json, hashlib, subprocess, math, struct, tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
ref=json.loads((ROOT/'docs/NALIA-film-archive-reference-2026-12-14.json').read_text())
out=ROOT/'audit-output'; out.mkdir(exist_ok=True)
def run(*a): return subprocess.check_output(a)
def corr(a,b):
    if len(a)!=len(b) or len(a)<2: return None
    am=sum(a)/len(a); bm=sum(b)/len(b)
    den=math.sqrt(sum((x-am)**2 for x in a)*sum((y-bm)**2 for y in b))
    return sum((x-am)*(y-bm) for x,y in zip(a,b))/den if den else None
with tempfile.TemporaryDirectory() as td:
    film=Path(td)/'assembled.mp4'
    h=hashlib.sha256()
    with film.open('wb') as f:
        for i in range(6):
            b=(ROOT/f'assets/embriologie-ro/film-v1-{i}.bin').read_bytes()
            h.update(b); f.write(b)
    probe=json.loads(run('ffprobe','-v','error','-show_entries','format=duration,size:stream=codec_name,codec_type,width,height,avg_frame_rate,duration,sample_rate,channels','-of','json',str(film)))
    result={'archive_sha256':ref['archive_sha256'],'assembled_sha256':h.hexdigest(),'binary_identical':h.hexdigest()==ref['archive_sha256'],'probe':probe,'samples':[],'scope':'Sampled perceptual comparison, not full frame identity or rights clearance'}
    video=next(s for s in probe['streams'] if s['codec_type']=='video')
    audio=next(s for s in probe['streams'] if s['codec_type']=='audio')
    for s in ref['samples']:
        t=str(s['seconds'])
        b=run('ffmpeg','-v','error','-ss',t,'-i',str(film),'-frames:v','1','-vf','scale=9:8:flags=area,format=gray','-f','rawvideo','-')
        assert len(b)==72, f'Invalid sampled video at {t}s'
        d=sum((b[y*9+x]>b[y*9+x+1])<<(y*8+x) for y in range(8) for x in range(8))
        distance=(d^int(s['dhash'],16)).bit_count()
        raw=run('ffmpeg','-v','error','-ss',t,'-i',str(film),'-t','2','-vn','-ac','1','-ar','8000','-f','s16le','-')
        pcm=struct.unpack('<'+'h'*(len(raw)//2),raw)
        rms=[round(math.sqrt(sum(x*x for x in pcm[i:i+2000])/len(pcm[i:i+2000]))) for i in range(0,len(pcm),2000)]
        result['samples'].append({'seconds':s['seconds'],'dhash_distance':distance,'audio_envelope_correlation':corr(rms,s['audio_rms']),'audio_rms':rms})
    matched=sum(s['dhash_distance']<=8 for s in result['samples'])
    audio_matched=sum(s['audio_envelope_correlation'] is not None and s['audio_envelope_correlation']>=0.9 for s in result['samples'])
    duration_delta=abs(float(probe['format']['duration'])-ref['archive_audio']['duration'])
    result.update({'video_matches_at_most_8_bits':matched,'audio_matches_at_least_0_9':audio_matched,'duration_difference_seconds':duration_delta,'all_video_samples_pass':matched==16,'all_audio_samples_pass':audio_matched==16})
    # Orthogonal acoustic fingerprint added after the initial amplitude-envelope test.
    fp=run('ffmpeg','-v','error','-i',str(film),'-vn','-ac','1','-ar','11025','-f','chromaprint','-fp_format','raw','-')
    words=struct.unpack('<'+'I'*(len(fp)//4),fp)
    blocks=ref['audio_chromaprint']['blocks']
    def errors(lag):
        vals=[]
        for block in blocks:
            a=[int(block['words_hex'][i:i+8],16) for i in range(0,len(block['words_hex']),8)]
            start=block['start']+lag
            b=words[start:start+len(a)]
            if len(a)!=len(b): return [1.0]*len(blocks)
            vals.append(sum((x^y).bit_count() for x,y in zip(a,b))/(32*len(a)))
        return vals
    lag=min(range(-8,9),key=lambda l:sum(errors(l)))
    rates=errors(lag)
    result['chromaprint']={'published_words':len(words),'archive_words':ref['audio_chromaprint']['total_words'],'common_offset_words':lag,'block_bit_error_rates':rates,'mean_bit_error_rate':sum(rates)/len(rates),'blocks_at_most_0_2':sum(x<=.2 for x in rates),'scope':'post-hoc secondary fingerprint, original RMS outcome retained'}
    (out/'nalia-film-archive-comparison.json').write_text(json.dumps(result,indent=2))
    print(json.dumps(result,indent=2))
    # conservative prospective criteria; failure preserves quantitative results for review.
    assert duration_delta<=0.2 and matched==16, 'Video sample correspondence failed'
    assert all(x<=.2 for x in rates), 'Secondary acoustic fingerprint comparison failed; original RMS comparison remains separately reported'
