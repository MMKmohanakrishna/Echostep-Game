from PIL import Image

# Open the image
img = Image.open('maze grid-wrap.png')

# Convert to RGB mode
img = img.convert('RGB')

# Get the image data
data = img.getdata()

# Create a new list for the modified pixels
new_data = []

# Set a higher tolerance for what we consider "background"
tolerance = 50  # Increased tolerance to catch more of the background color

# Get the most common color (likely the background)
color_count = {}
for item in data:
    if item not in color_count:
        color_count[item] = 0
    color_count[item] += 1

background_color = max(color_count.items(), key=lambda x: x[1])[0]
r_bg, g_bg, b_bg = background_color

# Process each pixel
for item in data:
    r, g, b = item
    # If the pixel is close to the background color, make it black
    if (abs(r - r_bg) <= tolerance and 
        abs(g - g_bg) <= tolerance and 
        abs(b - b_bg) <= tolerance):
        new_data.append((0, 0, 0))  # Pure black
    else:
        new_data.append(item)  # Keep original color

# Put the modified pixel data back into the image
img.putdata(new_data)

# Save the new image with maximum quality
img.save('maze grid-wrap_black.png', 'PNG', quality=100)