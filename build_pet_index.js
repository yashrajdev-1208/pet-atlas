#!/usr/bin/env node
/*
  build_pet_index.js
  Scans project folders for pet images and metadata and emits frontend/public/pet-index.json
  Usage: node build_pet_index.js
*/
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname,'frontend','public','pet-index.json');
const SEARCH_PATHS = [
  path.join(__dirname,'archive_processed'),
  path.join(__dirname,'archive','PetImages'),
  path.join(__dirname,'frontend','public','pets_dataset')
];

function isImage(name){ return /\.(jpe?g|png|webp|avif)$/i.test(name); }

function walk(dir, cb){
  if(!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir,{withFileTypes:true});
  for(const e of entries){
    const p = path.join(dir,e.name);
    if(e.isDirectory()) walk(p,cb);
    else cb(p);
  }
}

const pets = [];
for(const base of SEARCH_PATHS){
  if(!fs.existsSync(base)) continue;
  walk(base, file=>{
    if(!isImage(file)) return;
    // infer dataset/species/breed from path segments
    const parts = file.split(path.sep).map(s=>s.trim()).filter(Boolean);
    const idx = parts.findIndex(p=>/dogs?|cats?/i.test(p));
    const dataset = parts.includes('archive_processed') ? 'archive_processed' : (parts.includes('PetImages')? 'PetImages' : 'public_dataset');
    const species = /dog/i.test(file) || /dogs/i.test(file) || parts.some(p=>/dog/i.test(p)) ? 'dog' : ( /cat/i.test(file) || parts.some(p=>/cat/i.test(p)) ? 'cat' : '' );
    // guess breed as parent folder name if available
    const parent = parts.length>=2 ? parts[parts.length-2] : '';
    const id = path.basename(file).replace(/[^a-z0-9.-]/gi,'');
    const rel = path.relative(path.join(__dirname,'frontend','public'), file).split(path.sep).join('/');
    const image = rel.startsWith('..') ? '/'+path.relative(__dirname, file).split(path.sep).join('/') : '/'+rel;
    pets.push({ id, image, dataset, species, breed: parent, metadata: {} });
  });
}

// attempt to read any metadata.json in archive_processed
const metaFile = path.join(__dirname,'archive_processed','metadata.json');
if(fs.existsSync(metaFile)){
  try{
    const meta = JSON.parse(fs.readFileSync(metaFile,'utf8'));
    // if meta is an array or object with ids
    if(Array.isArray(meta)){
      meta.forEach(m=>{
        const p = pets.find(x=>x.id===m.id|| (m.image && x.image.endsWith(m.image)));
        if(p) Object.assign(p, m);
      });
    }
  }catch(e){ console.warn('invalid metadata.json'); }
}

const outObj = { generatedAt: new Date().toISOString(), pets };
fs.mkdirSync(path.dirname(OUT),{recursive:true});
fs.writeFileSync(OUT, JSON.stringify(outObj,null,2), 'utf8');
console.log('Wrote', OUT, 'with', pets.length, 'assets');
