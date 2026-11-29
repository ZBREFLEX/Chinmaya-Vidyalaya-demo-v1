import campusImg from "../assets/images/hero/campus.jpeg";
import kindergartenImg from "../assets/images/kindergarten.png";
import bharatanatyamImg from "../assets/images/bharatanatyam.png";
import soccerImg from "../assets/images/soccer.png";

/**
 * Toggle the entire Events & Highlights section on or off.
 */
export const EVENTS_SECTION_ENABLED = true;

/**
 * Homepage Events & Highlights.
 * Manage published events, ordering, photos, videos, and text here.
 *
 * Supported mediaType values:
 * - 'image' : displays a photo (set mediaUrl to an imported image or /path/to/image.jpg)
 * - 'video' : displays a video (supports .mp4/.webm URLs or YouTube embed/watch URLs)
 * - 'none'  : text-only event card
 *
 * Optional detail fields: fullDescription, registrationNote, registrationUrl,
 * and additionalMedia. Add a Google Form URL to registrationUrl per event.
 */
export const HOME_EVENTS = [
  {
    id: "annual-day",
    published: true,
    order: 1,
    category: "Cultural",
    date: "Annual Celebration",
    title: "Bharatanatyam & Fine Arts",
    description:
      "Students showcase classical dance, music, and traditional arts on our campus stage, celebrating Indian culture and creative expression.",
    fullDescription:
      "Our annual celebration gives students a chance to share their learning through classical dance, music, and traditional arts. Families can enjoy performances that celebrate Indian culture while seeing the confidence, creativity, and teamwork students build through practice.",
    mediaType: "image",
    mediaUrl: bharatanatyamImg,
    mediaAlt: "Students performing Bharatanatyam in traditional costumes",
  },
  {
    id: "sports-meet",
    published: true,
    order: 2,
    category: "Sports",
    date: "Campus Athletics",
    title: "Inter-House Football & Athletics",
    description:
      "Teamwork, discipline, and sportsmanship come alive on our expansive playground through year-round coaching and inter-house tournaments.",
    fullDescription:
      "Students take part in football and athletics activities that encourage teamwork, discipline, and respect for others. Regular practice and inter-house events give children opportunities to build fitness, learn sportsmanship, and support their classmates on and off the field.",
    mediaType: "image",
    mediaUrl: soccerImg,
    mediaAlt: "Students playing football on the Chinmaya Vidyalaya ground",
  },
  {
    id: "kindergarten-day",
    published: true,
    order: 3,
    category: "Kindergarten",
    date: "Early Learning",
    title: "Joyful Beginnings in LKG & UKG",
    description:
      "Hands-on Montessori-inspired activities, storytelling, and play-based discovery in a warm, nurturing environment.",
    fullDescription:
      "Our LKG and UKG classrooms introduce young learners to new ideas through hands-on Montessori-inspired activities, stories, and purposeful play. Children are encouraged to explore at their own pace, practise early learning skills, and grow comfortable sharing ideas in a warm, supportive setting.",
    mediaType: "image",
    mediaUrl: kindergartenImg,
    mediaAlt: "Kindergarten children engaged in learning activities",
  },
  {
    id: "green-campus",
    published: true,
    order: 4,
    category: "Campus Life",
    date: "Chinmaya Gardens",
    title: "Eco Club & Herbal Garden",
    description:
      "Surrounded by lush greenery, students tend our herbal and vegetable gardens while learning environmental stewardship.",
    fullDescription:
      "The Eco Club gives students a practical way to care for the campus environment. Through tending herbal and vegetable gardens, they observe how plants grow, learn to value green spaces, and practise shared responsibility for the world around them.",
    mediaType: "image",
    mediaUrl: campusImg,
    mediaAlt: "Chinmaya Vidyalaya Kolazhy campus building and gardens",
  },
];
