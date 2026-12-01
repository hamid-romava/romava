const recordingType = document.querySelector('select[name="recordingType"]');
const recordingName = recordingType.form.elements.namedItem("name");

function updateRecordingName() {
  recordingName.required = recordingType.value === "before-after";
}

recordingType.addEventListener("change", updateRecordingName);
updateRecordingName();
