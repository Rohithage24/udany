# import os

# folders = [
#     "diseased cotton leaf"
#     "Bacterial Blight",
#     "Red Rot",
#     "fresh"
#     "blackspot",
#     "canker",
#     "septoria",
#     "stripe_rust",
#     "Healthy"
# ]

# for f in folders:
#     os.makedirs("dataset/" + f, exist_ok=True)

# print("Folders created")
import os

dataset_path = "dataset"

for folder in os.listdir(dataset_path):
    path = os.path.join(dataset_path, folder)
    print(folder, len(os.listdir(path)))