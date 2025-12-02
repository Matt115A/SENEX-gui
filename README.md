# SENEX - Scientific Experiment Design & Analysis Tool

A modern web-based application for designing and analyzing experimental data, specifically focused on E. coli dilution experiments with droplet microfluidics.

## Features

### 🧪 Experiment Design
- **Droplet Size Control**: Interactive slider (1-20 pL) with visual feedback
- **E. coli Residence**: Poisson distribution calculations for target cell counts
- **Bead Residence**: Concentration calculations for bead loading
- **Volume Calculator**: Automatic calculation of required volumes for target screening

### 💾 Project Management
- **Save/Load Projects**: Persistent storage of experimental designs
- **JSON-based Storage**: Human-readable project files
- **Project History**: Timestamped project versions

### 🎨 Modern Interface
- **Responsive Design**: Works on desktop and mobile devices
- **Real-time Updates**: Live calculation updates as parameters change
- **Visual Feedback**: Animated droplet visualization and result cards
- **Beautiful UI**: Modern gradients and smooth animations

## Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd SENEX-GUI
   ```

2. **Install Python dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the application**:
   ```bash
   python app.py
   ```

4. **Open your browser** and navigate to `http://localhost:5001`

## Usage

### Setting Up Your Experiment

1. **Droplet Size**: Use the slider to set your target droplet size (default: 5 pL)
   - The visual droplet will scale and change color based on your selection
   - Range: 1-20 pL

2. **E. coli Residence**: Set the target number of E. coli cells per droplet
   - Default: 0.3 (Poisson distribution with λ=0.3)
   - Range: 0.1-2.0
   - The system calculates required E. coli concentration in OD units

3. **Bead Residence**: Set the target number of beads per droplet
   - Default: 0.3 (Poisson distribution with λ=0.3)
   - Range: 0-5
   - The system calculates required bead concentration in beads/mL
   - **Note**: Practical maximum bead concentration is 1×10⁹ beads/mL

4. **Target E. coli Count**: Specify how many E. coli cells you want to screen
   - Default: 1,000 cells
   - Range: 100-100,000,000 cells (logarithmic scale)

### Understanding the Results

The application provides real-time calculations for:

- **E. coli Concentration**: Required OD units for your target residence
- **Bead Concentration**: Required beads/mL for your target residence
- **Total Volume**: Complete volume needed for the experiment
- **E. coli Volume**: Volume of E. coli solution needed
- **Bead Volume**: Volume of bead solution needed
- **Total Droplets**: Number of droplets that will be generated

### Saving and Loading Projects

1. **Save Project**: Click "Save Project" and enter a name
   - Projects are saved with timestamps
   - Files are stored in `data/projects/`

2. **Load Project**: Click "Load Project" to see saved experiments
   - Click on any project to load it
   - Use the delete button to remove unwanted projects

## Technical Details

### Backend Architecture

- **Flask**: Web framework for API endpoints
- **NumPy/SciPy**: Scientific calculations and statistical functions
- **JSON Storage**: Simple file-based project persistence

### Frontend Technologies

- **Vanilla JavaScript**: No framework dependencies
- **CSS Grid/Flexbox**: Modern layout techniques
- **CSS Animations**: Smooth transitions and visual feedback
- **Font Awesome**: Icons for better UX

### Scientific Calculations

The application uses Poisson distribution mathematics:

- **E. coli Concentration**: `λ / (droplet_volume_L * E_COLI_OD_PER_ML)`
- **Bead Concentration**: `λ / (droplet_volume_L * 1000)` (beads/mL)
- **Volume Calculations**: Account for 1:1 mixing ratio

### File Structure

```
SENEX-GUI/
├── app.py                 # Flask application
├── models.py              # Calculation engine
├── static/
│   ├── css/style.css      # Styling
│   └── js/main.js         # Frontend logic
├── templates/
│   └── index.html         # Main interface
├── data/projects/         # Saved projects
├── requirements.txt       # Dependencies
└── README.md             # Documentation
```

## API Endpoints

- `GET /`: Main application interface
- `POST /api/calculate`: Calculate experiment parameters
- `GET /api/projects`: List saved projects
- `POST /api/projects`: Save a new project
- `GET /api/projects/<filename>`: Load a specific project
- `DELETE /api/projects/<filename>`: Delete a project

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For questions or issues, please open an issue on the GitHub repository or contact the development team.

---

**SENEX** - Making experimental design accessible and beautiful.
