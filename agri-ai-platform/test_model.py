import cv2
import numpy as np
import tensorflow as tf
import json

# Load trained model
model = tf.keras.models.load_model("models/disease_model.h5")

# Load class labels
with open("models/class_labels.json") as f:
    class_names = json.load(f)

# Load test image
image_path = "D:/agri-ai-platform/test_leaf.JPG"   # change this

image = cv2.imread(image_path)

image = cv2.resize(image, (224,224))
image = image / 255.0
image = np.expand_dims(image, axis=0)

prediction = model.predict(image)

index = np.argmax(prediction)

print("Predicted Disease:", class_names[index])
print("Confidence:", np.max(prediction))