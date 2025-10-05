# Character Animation Files

Place your PNG files in this folder with these exact names:

- `smile1.png` - First smile expression
- `smile2.png` - Second smile expression (plays consecutively with smile1)
- `character_studying.png` - Study expression (random appearance during day)
- `sleepy.png` - Sleepy expression (only between 11 PM - 10 AM)

## Requirements:
- All files must be transparent PNG
- Same dimensions for consistent alignment
- Optimized for web (under 200KB each recommended)

## Usage:
The extension will automatically cycle between expressions based on:
- **Time of day**: Sleepy mode from 11 PM to 10 AM
- **Study mode**: 20% random chance during day hours
- **Normal mode**: Alternates between smile1 and smile2
- **Kiss animation**: Triggered on click or after notifications