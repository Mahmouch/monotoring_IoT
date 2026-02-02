import firebase_admin
from firebase_admin import credentials, db
from datetime import datetime
import time

# Charger la clé de service Firebase
cred = credentials.Certificate("C:/Users/mahmo/Desktop/stage-c290d-firebase-adminsdk-fbsvc-500e339248.json")

# Initialiser l'app Firebase
firebase_admin.initialize_app(cred, {
    'databaseURL': 'https://stage-c290d-default-rtdb.firebaseio.com/'
})

def sauvegarder_donnees_temp_hum_press():
    # Lire les données actuelles
    ref_actuel = db.reference('/')
    donnees = ref_actuel.get()

    if not donnees:
        print("Aucune donnée trouvée.")
        return

    temperature = donnees.get('Temperature')
    humidite = donnees.get('Humidity')
    pression = donnees.get('pression')
    niveau = donnees.get('valeur_brute')  # Ajout de la pression

   

    # Format de date et heure actuelles
    now = datetime.now()
    date_str = now.strftime('%Y-%m-%d')
    heure_str = now.strftime('%H:%M:%S')

    # Préparer la référence où enregistrer
    ref_historique = db.reference(f'/capteurs/{date_str}/{heure_str}')
    ref_historique.set({
        'Temperature': temperature,
        'Humidity': humidite,
        'pression': pression,
        'valeur_brute' : niveau
    })

    print(f'Données enregistrées à {date_str} {heure_str} -> Temp={temperature}°C | Hum={humidite}% | Pression={pression} hPa | Niv={niveau} ' )

# Boucle principale
while True:
    try:
        sauvegarder_donnees_temp_hum_press()
    except Exception as e:
        print(f"Erreur : {e}")
    time.sleep(80)  # 5 minutes
