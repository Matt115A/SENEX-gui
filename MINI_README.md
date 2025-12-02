# SENEX - Quick Start Guide

A modern web-based tool for designing E. coli dilution experiments with droplet microfluidics.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Start the Application
```bash
python run.py
```
*or*
```bash
python app.py
```

### 3. Open Your Browser
Navigate to: **http://localhost:5001**

## 🧪 What You Can Do

- **Design Experiments**: Set droplet size (1-20 pL), E. coli residence (0.1-2.0), bead residence (0-5)
- **Smart Warnings**: Automatic alerts when bead concentration exceeds practical limits
- **Real-time Calculations**: Get instant feedback on concentrations and volumes
- **Save/Load Projects**: Store your experimental designs for later use
- **Beautiful Interface**: Modern, responsive design with smooth animations

## 📊 Key Features

- **Droplet Size Control**: Interactive slider with visual feedback
- **Poisson Distribution**: Scientific calculations for cell/bead loading
- **Logarithmic Scale**: Target E. coli count (100 to 100M) with log-scale slider
- **Volume Calculator**: Automatic calculation of required volumes
- **Project Management**: Save, load, and delete experimental designs

## 🔧 Technical Details

- **Backend**: Flask API with scientific calculation engine
- **Frontend**: Vanilla JavaScript with modern CSS
- **Storage**: JSON-based project files
- **Port**: 5001 (to avoid conflicts with AirPlay on macOS)

## 📁 Project Structure

```
SENEX-GUI/
├── app.py              # Flask application
├── models.py           # Scientific calculations
├── run.py              # Startup script
├── static/             # CSS and JavaScript
├── templates/          # HTML templates
├── data/projects/      # Saved projects
└── requirements.txt    # Python dependencies
```

## 🛑 Stopping the Application

Press **Ctrl+C** in the terminal where the app is running.

---

**Need help?** Check the full README.md for detailed documentation.
