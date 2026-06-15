
export const RIDE_GO = "UberGo";
export const RIDE_X = "UberX";
export const RIDE_PREMIER = "Premier";


export const ROUTE_COMFORT = "comfort"; 
export const ROUTE_SHORTEST = "shortest"; 


export const recommendRide = (travellers, ages = []) => {
  const count = Math.max(
    Number(travellers) || ages.length || 1,
    ages.length || 1
  );

  const valid = ages
    .map((a) => Number(a))
    .filter((a) => !Number.isNaN(a) && a >= 0);

  const maxAge = valid.length ? Math.max(...valid) : null;
  const minAge = valid.length ? Math.min(...valid) : null;

  const hasElderly = maxAge !== null && maxAge >= 60;
  const hasChild = minAge !== null && minAge <= 5;
  const allYoung =
    valid.length > 0 && maxAge !== null && maxAge <= 35;
  const largeGroup = count >= 4;

  const reasons = [];

  let recommendedRide = RIDE_GO;
  let routePreference = ROUTE_SHORTEST;
  let profile = "standard";

  if (hasElderly) {
    profile = "elderly";
    recommendedRide = RIDE_PREMIER;
    routePreference = ROUTE_COMFORT;
    reasons.push(
      `A passenger is ${maxAge}+, so comfort matters most — Premier offers a smoother, roomier ride.`
    );
    reasons.push(
      "Route is optimised for smooth roads with fewer turns and lighter traffic."
    );
  } else if (hasChild) {
    profile = "family";
    recommendedRide = RIDE_X;
    routePreference = ROUTE_COMFORT;
    reasons.push(
      `Travelling with a young child (age ${minAge}) — UberX gives a calmer, comfier ride.`
    );
    reasons.push(
      "Route favours smooth, low-traffic roads for a gentler trip."
    );
  } else if (allYoung) {
    profile = "young";
    recommendedRide = largeGroup ? RIDE_X : RIDE_GO;
    routePreference = ROUTE_SHORTEST;
    reasons.push(
      "Young group — prioritising the quickest, most affordable option."
    );
    reasons.push("Route is the shortest / fastest path to the destination.");
  } else {
    profile = "mixed";
    recommendedRide = largeGroup ? RIDE_X : RIDE_GO;
    routePreference = ROUTE_SHORTEST;
    reasons.push(
      "Mixed ages — balancing cost and time with a standard ride."
    );
  }

  if (largeGroup && recommendedRide === RIDE_GO) {
    recommendedRide = RIDE_X;
    reasons.push(
      `${count} travellers — upgrading to UberX for more space.`
    );
  }

  const headline =
    profile === "elderly"
      ? "Comfort-first trip recommended"
      : profile === "family"
      ? "Family-friendly ride recommended"
      : profile === "young"
      ? "Fast & affordable ride recommended"
      : "Balanced ride recommended";

  return {
    count,
    ages: valid,
    profile,
    recommendedRide,
    routePreference,
    headline,
    reasons,
  };
};

export const buildRecommendationPrompt = (rec, origin, destination) => {
  const route =
    rec.routePreference === ROUTE_COMFORT
      ? "a comfortable, smooth, low-traffic route"
      : "the shortest, fastest route";

  return [
    "You are a friendly ride-hailing assistant.",
    `Travellers: ${rec.count}.`,
    rec.ages.length ? `Ages: ${rec.ages.join(", ")}.` : "",
    origin ? `Pickup: ${origin}.` : "",
    destination ? `Destination: ${destination}.` : "",
    `Recommended vehicle: ${rec.recommendedRide}.`,
    `Recommended route: ${route}.`,
    "In 2-3 short sentences, warmly explain why this vehicle and route suit these travellers. Do not invent prices.",
  ]
    .filter(Boolean)
    .join("\n");
};
