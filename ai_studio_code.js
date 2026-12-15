rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Global Safety Net (Default Deny)
    match /{document=**} {
      allow read, write: if false;
    }

    // Reusable Hardened Helpers
    function isSignedIn() {
      return request.auth != null;
    }

    function isVerifiedEmail() {
      return isSignedIn() && request.auth.token.email_verified == true;
    }

    function isValidId(id) {
      return id is string && id.size() >= 1 && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\-]+$');
    }

    function incoming() {
      return request.resource.data;
    }

    function existing() {
      return resource.data;
    }

    function isOwner(userId) {
      return isSignedIn() && request.auth.uid == userId;
    }

    function isValidFarmerProfile(data) {
      return data.keys().hasAll([
        'uid', 'farmerName', 'mobileNumber', 'village', 'district',
        'preferredLanguage', 'primaryCrop', 'createdAt', 'updatedAt'
      ])
      && data.keys().hasOnly([
        'uid', 'farmerName', 'mobileNumber', 'village', 'district',
        'preferredLanguage', 'primaryCrop', 'createdAt', 'updatedAt'
      ])
      && data.uid is string && data.uid == request.auth.uid && isValidId(data.uid)
      && data.farmerName is string && data.farmerName.size() >= 1 && data.farmerName.size() <= 100
      && data.mobileNumber is string && data.mobileNumber.size() >= 6 && data.mobileNumber.size() <= 20
      && data.mobileNumber.matches('^[0-9+\\-\\s]+$')
      && data.village is string && data.village.size() >= 1 && data.village.size() <= 100
      && data.district is string && data.district.size() >= 1 && data.district.size() <= 100
      && data.preferredLanguage in ['en', 'te']
      && data.primaryCrop in ['chilli', 'cotton', 'paddy']
      && data.createdAt is timestamp
      && data.updatedAt is timestamp;
    }

    function isValidDiagnosis(data) {
      return data.keys().hasAll([
        'id', 'ownerId', 'crop', 'analysisMode', 'imageThumbDataUrl',
        'cropDetected', 'diseaseId', 'diseaseName', 'diseaseNameTe',
        'category', 'confidence', 'isConfirmed', 'statusMessage',
        'organicSummary', 'chemicalSummary', 'notes', 'createdAt', 'updatedAt'
      ])
      && data.keys().hasOnly([
        'id', 'ownerId', 'crop', 'analysisMode', 'imageThumbDataUrl',
        'cropDetected', 'diseaseId', 'diseaseName', 'diseaseNameTe',
        'category', 'confidence', 'isConfirmed', 'statusMessage',
        'organicSummary', 'chemicalSummary', 'notes', 'createdAt', 'updatedAt'
      ])
      && isValidId(data.id)
      && data.ownerId is string && data.ownerId == request.auth.uid && isValidId(data.ownerId)
      && data.crop in ['chilli', 'cotton', 'paddy']
      && data.analysisMode in ['disease', 'pest']
      && data.imageThumbDataUrl is string && data.imageThumbDataUrl.size() <= 250000
      && data.cropDetected is string && data.cropDetected.size() >= 1 && data.cropDetected.size() <= 100
      && data.diseaseId is string && data.diseaseId.size() >= 1 && data.diseaseId.size() <= 100
      && data.diseaseName is string && data.diseaseName.size() >= 1 && data.diseaseName.size() <= 160
      && data.diseaseNameTe is string && data.diseaseNameTe.size() >= 1 && data.diseaseNameTe.size() <= 220
      && data.category is string && data.category.size() >= 1 && data.category.size() <= 80
      && data.confidence is number && data.confidence >= 0 && data.confidence <= 100
      && data.isConfirmed is bool
      && data.statusMessage is string && data.statusMessage.size() >= 1 && data.statusMessage.size() <= 500
      && data.organicSummary is string && data.organicSummary.size() <= 1200
      && data.chemicalSummary is string && data.chemicalSummary.size() <= 1200
      && data.notes is string && data.notes.size() <= 500
      && data.createdAt is timestamp
      && data.updatedAt is timestamp;
    }

    function isValidReminder(data) {
      return data.keys().hasAll([
        'id', 'ownerId', 'crop', 'title', 'dueDate', 'completed', 'createdAt', 'updatedAt'
      ])
      && data.keys().hasOnly([
        'id', 'ownerId', 'crop', 'title', 'dueDate', 'completed', 'createdAt', 'updatedAt'
      ])
      && isValidId(data.id)
      && data.ownerId is string && data.ownerId == request.auth.uid && isValidId(data.ownerId)
      && data.crop in ['chilli', 'cotton', 'paddy']
      && data.title is string && data.title.size() >= 1 && data.title.size() <= 160
      && data.dueDate is string && data.dueDate.size() >= 4 && data.dueDate.size() <= 40
      && data.completed is bool
      && data.createdAt is timestamp
      && data.updatedAt is timestamp;
    }

    // Farmer Profiles (PII isolated, strictly owner-only get/write, no list)
    match /users/{userId} {
      allow get: if isValidId(userId) && isOwner(userId);
      allow list: if false;
      allow create: if isVerifiedEmail() && isValidId(userId) && isOwner(userId)
        && isValidFarmerProfile(incoming())
        && incoming().uid == userId
        && incoming().createdAt == request.time
        && incoming().updatedAt == request.time;
      allow update: if isVerifiedEmail() && isValidId(userId) && isOwner(userId)
        && isValidFarmerProfile(incoming())
        && incoming().uid == existing().uid
        && incoming().createdAt == existing().createdAt
        && incoming().updatedAt == request.time
        && incoming().diff(existing()).affectedKeys().hasOnly([
          'farmerName', 'mobileNumber', 'village', 'district',
          'preferredLanguage', 'primaryCrop', 'updatedAt'
        ]);
      allow delete: if isValidId(userId) && isOwner(userId);
    }

    // Crop Disease & Pest Diagnosis History
    match /diagnoses/{diagnosisId} {
      allow get: if isSignedIn() && isValidId(diagnosisId) && existing().ownerId == request.auth.uid;
      allow list: if isSignedIn() && existing().ownerId == request.auth.uid;
      allow create: if isVerifiedEmail() && isValidId(diagnosisId)
        && isValidDiagnosis(incoming())
        && incoming().id == diagnosisId
        && incoming().createdAt == request.time
        && incoming().updatedAt == request.time;
      allow update: if isVerifiedEmail() && isValidId(diagnosisId)
        && isValidDiagnosis(incoming())
        && existing().ownerId == request.auth.uid
        && incoming().id == existing().id
        && incoming().ownerId == existing().ownerId
        && incoming().createdAt == existing().createdAt
        && incoming().updatedAt == request.time
        && incoming().diff(existing()).affectedKeys().hasOnly(['notes', 'updatedAt']);
      allow delete: if isSignedIn() && isValidId(diagnosisId) && existing().ownerId == request.auth.uid;
    }

    // Field Inspection & Prevention Reminders
    match /reminders/{reminderId} {
      allow get: if isSignedIn() && isValidId(reminderId) && existing().ownerId == request.auth.uid;
      allow list: if isSignedIn() && existing().ownerId == request.auth.uid;
      allow create: if isVerifiedEmail() && isValidId(reminderId)
        && isValidReminder(incoming())
        && incoming().id == reminderId
        && incoming().createdAt == request.time
        && incoming().updatedAt == request.time;
      allow update: if isVerifiedEmail() && isValidId(reminderId)
        && isValidReminder(incoming())
        && existing().ownerId == request.auth.uid
        && incoming().id == existing().id
        && incoming().ownerId == existing().ownerId
        && incoming().createdAt == existing().createdAt
        && incoming().updatedAt == request.time
        && incoming().diff(existing()).affectedKeys().hasOnly(['completed', 'title', 'dueDate', 'updatedAt']);
      allow delete: if isSignedIn() && isValidId(reminderId) && existing().ownerId == request.auth.uid;
    }
  }
}