# Speak each Uyghur sentence with VoxCPM2 + the Anadil Uyghur LoRA (no reference voice).
# Every sentence is split at full stops; each piece is generated up to 5 times and the take a Uyghur
# speech recognizer hears closest to the text is kept.  Output: build/ugc/<md5 of text>.wav (44.1 kHz).
#   <venv>/bin/python gen_ug.py build/ug_texts.txt
import torch,os,sys,json,re,hashlib,difflib
torch.jit.script=getattr(torch.jit,"script",None) or (lambda f:f)
os.environ["HF_HUB_DISABLE_XET"]="1"
import numpy as np,librosa,scipy.io.wavfile as wf
from huggingface_hub import snapshot_download
from transformers import pipeline
asr=pipeline("automatic-speech-recognition",model="ixxan/whisper-small-uyghur-thugy20")
lr=snapshot_download("Anadilorg/Anadil_Uyghur_TTS",allow_patterns=["lora_config.json","lora_weights.safetensors","config.json"])
from voxcpm.core import VoxCPM
from voxcpm.model.voxcpm2 import LoRAConfig
m=VoxCPM.from_pretrained(hf_model_id="openbmb/VoxCPM2",load_denoiser=False,optimize=False,
  lora_config=LoRAConfig(**json.load(open(lr+"/lora_config.json")).get("lora_config",{})),lora_weights_path=lr+"/lora_weights.safetensors")
SR=m.tts_model.sample_rate;OUT=44100
L=dict(zip("اەبپتجچخدرزژسشغفقكگڭلمنھوۇۆۈۋېىي",["a","e","b","p","t","j","ch","x","d","r","z","zh","s","sh","gh","f","q","k","g","ng","l","m","n","h","o","u","ö","ü","w","é","i","y"]))
def lat(s):return re.sub(" +"," ",re.sub(r"[^a-zéöü ]"," ","".join(L.get(c,"" if c=="ئ" else (" " if not c.isalpha() else c)) for c in s))).strip()
def heard(a):
  h=asr({"raw":librosa.resample(a.astype(np.float32),orig_sr=SR,target_sr=16000),"sampling_rate":16000})["text"].lower()
  return re.sub(" +"," ",re.sub(r"[^a-zéöü ]"," ",h.replace("’","").replace("'",""))).strip()
def trim(a):
  on=np.where(np.abs(a)>0.01*np.abs(a).max())[0];return a[max(0,on[0]-int(SR*.05)):on[-1]+int(SR*.1)]
log=open("build/ug_gen_log.txt","a")
texts=[l.strip() for l in open(sys.argv[1]) if l.strip()]
os.makedirs("build/ugc",exist_ok=True)
for n,text in enumerate(texts):
  f=f"build/ugc/{hashlib.md5(text.encode()).hexdigest()}.wav"
  if os.path.exists(f):continue
  pieces=[p for p in re.split(r"(?<=\.)\s+",text) if p.strip()];out=[]
  for p in pieces:
    want=lat(p);best=None
    for seed in range(int(os.environ.get("SEED0",0)),int(os.environ.get("SEED0",0))+5):
      torch.manual_seed(seed)
      a=m.generate(text=p,cfg_value=2.0,inference_timesteps=10,normalize=True,max_len=900,min_len=2)
      h=heard(a);e=1-difflib.SequenceMatcher(None,h,want).ratio()
      if best is None or e<best[0]:best=(e,a,h,seed)
      if e<=0.04 or (seed>=1 and e<=0.07) or (seed>=2 and e<=0.10):break
    print(f"{n+1}/{len(texts)} cer={best[0]:.3f} seed={best[3]} | {want} | {best[2]}",file=log,flush=True)
    out+=[trim(best[1]),np.zeros(int(SR*.3))]
  a=np.concatenate(out[:-1]);a=librosa.resample(a.astype(np.float32),orig_sr=SR,target_sr=OUT)
  wf.write(f,OUT,(np.clip(a/np.abs(a).max()*.9,-1,1)*32767).astype(np.int16))
print("done",file=log,flush=True)
