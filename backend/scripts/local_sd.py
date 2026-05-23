import sys
import torch
from diffusers import StableDiffusionPipeline
import argparse
import os

def generate_image(prompt, output_path):
    print(f"Loading Stable Diffusion model... (This will download ~4GB on first run)")
    model_id = "runwayml/stable-diffusion-v1-5"
    
    # Check if GPU is available
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"Using device: {device}")
    
    # Load pipeline
    pipe = StableDiffusionPipeline.from_pretrained(model_id, torch_dtype=torch.float16 if device == "cuda" else torch.float32)
    pipe = pipe.to(device)
    
    # Generate image
    print(f"Generating image for prompt: {prompt}")
    image = pipe(prompt, num_inference_steps=25).images[0]
    
    # Save image
    image.save(output_path)
    print(f"SUCCESS:{output_path}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--prompt", type=str, required=True, help="Text prompt for generation")
    parser.add_argument("--output", type=str, required=True, help="Output file path")
    args = parser.parse_args()
    
    try:
        generate_image(args.prompt, args.output)
    except Exception as e:
        print(f"ERROR:{str(e)}")
        sys.exit(1)
