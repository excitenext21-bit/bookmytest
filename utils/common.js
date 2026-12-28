export const calculateTotalTestCount = (packageItem) => {
  let selectedProfileTestCount = 0;
  let selectedTestCount = 0;

  packageItem.selectedProfiles.forEach((selectedProfile) => {
    selectedProfile.profileRef.forEach((profile) => {
      selectedProfileTestCount += profile.tests.length;
    });

    if (selectedProfile?.selectedTests) {
      selectedTestCount += selectedProfile.selectedTests.length;
    }
  });

  const totalTestCount = selectedProfileTestCount + selectedTestCount;

  return totalTestCount;
};

export const capitalizeFirstLetterOfEachWord = (string) => {
  return string
    ?.toLowerCase()
    ?.split(' ')
    ?.map(word => word.charAt(0).toUpperCase() + word.slice(1))
    ?.join(' ');
}

export const capitalizeAndRemoveUnderscore = (string) => {
  if (string?.includes('_')) {
    const words = string?.split('_');

    const formattedString = words
      ?.map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join('');

    return formattedString;
  }
  return string;
}