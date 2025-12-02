import numpy as np
from scipy import stats
import json
import os
from datetime import datetime

class ExperimentCalculator:
    """Core calculation engine for experimental design"""
    
    def __init__(self):
        # Constants
        self.E_COLI_OD_PER_ML = 1e9  # E. coli cells per OD unit per ml
        self.BEAD_DENSITY = 1.05  # g/cm³ for typical polystyrene beads
        
    def calculate_droplet_volume_pl(self, droplet_size_pl):
        """Convert droplet size to volume in picoliters"""
        return droplet_size_pl
    
    def calculate_poisson_lambda(self, target_residence, droplet_volume_pl):
        """Calculate lambda for Poisson distribution to achieve target residence"""
        # For Poisson distribution, lambda = mean number of events
        return target_residence
    
    def calculate_e_coli_concentration_od(self, target_residence, droplet_volume_pl):
        """Calculate required E. coli concentration in OD units"""
        lambda_val = self.calculate_poisson_lambda(target_residence, droplet_volume_pl)
        
        # Convert droplet volume from pL to L
        droplet_volume_l = droplet_volume_pl * 1e-12
        
        # Calculate concentration needed: lambda / volume
        concentration_cells_per_l = lambda_val / droplet_volume_l
        
        # Convert to per mL and then to OD units
        concentration_cells_per_ml = concentration_cells_per_l * 1000
        concentration_od = concentration_cells_per_ml / self.E_COLI_OD_PER_ML
        
        return concentration_od
    
    def calculate_bead_concentration_beads_per_ml(self, target_residence, droplet_volume_pl):
        """Calculate required bead concentration in beads/ml"""
        lambda_val = self.calculate_poisson_lambda(target_residence, droplet_volume_pl)
        
        # Convert droplet volume from pL to L
        droplet_volume_l = droplet_volume_pl * 1e-12
        
        # Calculate concentration needed: lambda / volume
        concentration_beads_per_l = lambda_val / droplet_volume_l
        
        # Convert to beads/ml (same as E. coli but without OD conversion)
        concentration_beads_per_ml = concentration_beads_per_l * 1000
        
        return concentration_beads_per_ml
    
    def check_bead_concentration_feasibility(self, bead_concentration_beads_per_ml):
        """Check if bead concentration is within practical limits"""
        max_feasible_concentration = 1e9  # 1×10^9 beads/mL
        # Use a small tolerance for floating point comparison
        tolerance = 1e-6
        return bead_concentration_beads_per_ml <= (max_feasible_concentration + tolerance)
    
    def calculate_volumes_for_screening(self, target_e_coli_count, e_coli_concentration_od, 
                                      bead_concentration_beads_per_ml, droplet_volume_pl):
        """Calculate volumes needed for target screening count"""
        
        # Calculate how many E. coli cells per droplet we expect
        e_coli_per_droplet = e_coli_concentration_od * self.E_COLI_OD_PER_ML * droplet_volume_pl * 1e-12
        
        # Calculate total droplets needed to screen target_e_coli_count cells
        total_droplets = target_e_coli_count / e_coli_per_droplet
        
        # Calculate total volume needed (accounting for 1:1 mixing)
        # Each droplet is droplet_volume_pl pL, so total volume in pL is:
        total_volume_pl = total_droplets * droplet_volume_pl
        
        # Convert to mL
        total_volume_ml = total_volume_pl * 1e-9  # Convert pL to mL
        component_volume_ml = total_volume_ml / 2  # 1:1 mixing ratio
        
        return {
            'total_volume_ml': total_volume_ml,
            'e_coli_volume_ml': component_volume_ml,
            'bead_volume_ml': component_volume_ml,
            'total_droplets': total_droplets
        }
    
    def calculate_experiment_parameters(self, droplet_size_pl, e_coli_residence, 
                                      bead_residence, target_e_coli_count):
        """Calculate all experiment parameters"""
        
        # Calculate concentrations
        e_coli_concentration_od = self.calculate_e_coli_concentration_od(e_coli_residence, droplet_size_pl)
        bead_concentration_beads_per_ml = self.calculate_bead_concentration_beads_per_ml(bead_residence, droplet_size_pl)
        
        # Check bead concentration feasibility
        bead_concentration_feasible = self.check_bead_concentration_feasibility(bead_concentration_beads_per_ml)
        
        # Calculate volumes
        volume_data = self.calculate_volumes_for_screening(
            target_e_coli_count, e_coli_concentration_od, 
            bead_concentration_beads_per_ml, droplet_size_pl
        )
        
        return {
            'droplet_size_pl': droplet_size_pl,
            'e_coli_residence': e_coli_residence,
            'bead_residence': bead_residence,
            'target_e_coli_count': target_e_coli_count,
            'e_coli_concentration_od': e_coli_concentration_od,
            'bead_concentration_beads_per_ml': bead_concentration_beads_per_ml,
            'bead_concentration_feasible': bead_concentration_feasible,
            'max_feasible_bead_concentration': 1e9,
            'total_volume_ml': volume_data['total_volume_ml'],
            'e_coli_volume_ml': volume_data['e_coli_volume_ml'],
            'bead_volume_ml': volume_data['bead_volume_ml'],
            'total_droplets': volume_data['total_droplets']
        }

class ProjectManager:
    """Handles saving and loading experimental projects"""
    
    def __init__(self, data_dir="data/projects"):
        self.data_dir = data_dir
        os.makedirs(data_dir, exist_ok=True)
    
    def save_project(self, project_name, experiment_data):
        """Save experiment data to JSON file"""
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"{project_name}_{timestamp}.json"
        filepath = os.path.join(self.data_dir, filename)
        
        project_data = {
            'name': project_name,
            'timestamp': timestamp,
            'experiment_data': experiment_data
        }
        
        with open(filepath, 'w') as f:
            json.dump(project_data, f, indent=2)
        
        return filename
    
    def load_project(self, filename):
        """Load experiment data from JSON file"""
        filepath = os.path.join(self.data_dir, filename)
        
        with open(filepath, 'r') as f:
            project_data = json.load(f)
        
        return project_data
    
    def list_projects(self):
        """List all saved projects"""
        projects = []
        for filename in os.listdir(self.data_dir):
            if filename.endswith('.json'):
                filepath = os.path.join(self.data_dir, filename)
                with open(filepath, 'r') as f:
                    project_data = json.load(f)
                    projects.append({
                        'filename': filename,
                        'name': project_data['name'],
                        'timestamp': project_data['timestamp']
                    })
        
        return sorted(projects, key=lambda x: x['timestamp'], reverse=True)
