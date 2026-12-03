import os
import shutil
import random
from PIL import Image
import json
from pymongo import MongoClient

SOURCE_DIR = os.path.join("archive", "PetImages")
PROCESSED_DIR = "archive_processed" # Using a distinct folder to avoid touching raw data
METADATA_FILE = os.path.join(PROCESSED_DIR, "metadata.json")

def ensure_dir(path):
    if not os.path.exists(path):
        os.makedirs(path)

def generate_thumbnail(src, dest, size=(300, 300)):
    try:
        with Image.open(src) as img:
            img.thumbnail(size)
            # Create thumbnail filename
            name, ext = os.path.splitext(os.path.basename(src))
            thumb_name = f"{name}_thumb{ext}"
            thumb_path = os.path.join(os.path.dirname(dest), thumb_name)
            img.save(thumb_path)
            # Copy original as well
            shutil.copy2(src, dest)
            return True, thumb_path
    except Exception as e:
        print(f"Error processing {src}: {e}")
        return False, None

def process_batch():
    ensure_dir(PROCESSED_DIR)
    metadata = []
    pet_id_counter = 1
    
    # Categories to process
    categories = {"Dog": "dogs", "Cat": "cats"}
    
    for raw_cat, out_cat in categories.items():
        src_path = os.path.join(SOURCE_DIR, raw_cat)
        if not os.path.exists(src_path):
            print(f"Source not found: {src_path}")
            continue
            
        files = [f for f in os.listdir(src_path) if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
        random.shuffle(files)
        # Select test batch of 20 images
        test_files = files[:20]
        
        # Put raw PetImages in 'unclassified'
        breed_dir = os.path.join(PROCESSED_DIR, out_cat, "unclassified")
        ensure_dir(breed_dir)
        
        for f in test_files:
            orig_src = os.path.join(src_path, f)
            dest = os.path.join(breed_dir, f)
            
            success, thumb_path = generate_thumbnail(orig_src, dest)
            if success:
                record = {
                    "id": f"arch_{pet_id_counter}",
                    "species": raw_cat,
                    "breed": "Unclassified",
                    "original_path": orig_src.replace("\\", "/"),
                    "image_path": dest.replace("\\", "/"),
                    "thumbnail_path": thumb_path.replace("\\", "/"),
                    "name": f"Rescue #{pet_id_counter}",
                    "price": random.randint(3000, 15000), # Indian Price in INR
                    "owner": {
                        "name": "SmartPaws Archive Rescue",
                        "phone": "91-9876543210",
                        "location": "Local Shelter, India"
                    }
                }
                metadata.append(record)
                pet_id_counter += 1
                
    # Now try to process some ALREADY CLASSIFIED ones from frontend/public/pets_dataset as a bonus
    classified_src = os.path.join("frontend", "public", "pets_dataset")
    if os.path.exists(classified_src):
        for breed in os.listdir(classified_src):
            breed_src = os.path.join(classified_src, breed)
            if os.path.isdir(breed_src):
                breed_name = breed.replace("_", " ")
                # Standardize specific misspellings if they exist (Rule 4)
                if breed_name.lower() == "lambrador":
                    breed_name = "Labrador Retriever"
                
                # Assume all in pets_dataset are dogs for now based on previous knowledge
                out_cat = "dogs" 
                raw_cat = "Dog"
                breed_dir = os.path.join(PROCESSED_DIR, out_cat, breed_name)
                ensure_dir(breed_dir)
                
                files = [f for f in os.listdir(breed_src) if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
                for f in files[:2]: # take 2 per breed for test batch
                    orig_src = os.path.join(breed_src, f)
                    dest = os.path.join(breed_dir, f)
                    
                    success, thumb_path = generate_thumbnail(orig_src, dest)
                    if success:
                        record = {
                            "id": f"arch_{pet_id_counter}",
                            "species": raw_cat,
                            "breed": breed_name,
                            "original_path": orig_src.replace("\\", "/"),
                            "image_path": dest.replace("\\", "/"),
                            "thumbnail_path": thumb_path.replace("\\", "/"),
                            "name": f"{breed_name}",
                            "price": random.randint(10000, 45000),
                            "owner": {
                                "name": "Verified Breeder",
                                "phone": "91-8887776665",
                                "location": "Mumbai, India"
                            }
                        }
                        metadata.append(record)
                        pet_id_counter += 1
                        
    # Save to JSON
    with open(METADATA_FILE, 'w') as f:
        json.dump(metadata, f, indent=4)
    print(f"Generated {len(metadata)} records in {METADATA_FILE}")
    
    # Save to MongoDB
    try:
        client = MongoClient("mongodb://localhost:27017/", serverSelectionTimeoutMS=2000)
        db = client.smartpaws_db
        client.server_info()
        db.archive_pets.drop() # clear old
        db.archive_pets.insert_many(metadata)
        print("Successfully saved metadata to MongoDB 'archive_pets' collection.")
    except Exception as e:
        print("MongoDB not available. Skipping DB insert. Data available in metadata.json")
        
if __name__ == "__main__":
    process_batch()
