from PIL import Image

def should_be_transparent(r, g, b, a):
    # Check if pixel is part of the dark/checkered background
    # This catches both black and dark gray pixels
    is_dark = r < 50 and g < 50 and b < 50
    is_gray = abs(r - g) < 10 and abs(g - b) < 10 and r < 128
    return is_dark or is_gray

# Open the image
img = Image.open('Ghost.png')

# Convert to RGBA if it isn't already
img = img.convert('RGBA')

# Get the image data
data = img.getdata()

# Create a new list for the modified pixels
new_data = []

# Process each pixel
for item in data:
    r, g, b, a = item
    if should_be_transparent(r, g, b, a):
        new_data.append((0, 0, 0, 0))  # Make fully transparent
    else:
        new_data.append(item)  # Keep original pixel exactly as is

# Put the modified pixel data back into the image
img.putdata(new_data)

# Save with maximum quality to preserve ghost effects
img.save('Ghost_clean.png', 'PNG', optimize=False, quality=100)