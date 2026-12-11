export const getDestinationImage = (destination) => {
  const city = destination?.toLowerCase() || "";

  if (city.includes("paris")) {
    return "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1920&q=80";
  }

  if (city.includes("ho chi minh") || city.includes("saigon")) {
    return "https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=1920&q=80";
  }

  if (city.includes("tokyo")) {
    return "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1920&q=80";
  }

  if (city.includes("seoul")) {
    return "https://images.unsplash.com/photo-1538485399081-7191377e8241?auto=format&fit=crop&w=1920&q=80";
  }

  if (city.includes("london")) {
    return "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1920&q=80";
  }

  if (city.includes("new york")) {
    return "https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?auto=format&fit=crop&w=1920&q=80";
  }

  if (city.includes("bangkok")) {
    return "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1920&q=80";
  }

  if (city.includes("singapore")) {
    return "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1920&q=80";
  }

  if (city.includes("da nang") || city.includes("danang")) {
    return "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1920&q=80";
  }

  return "/private.png";
};
