import MandatoryDisclosure from './MandatoryDisclosure';

const sections = [
  ['disclosure', 'mandatory-public-disclosure'],
  ['affiliation', 'affiliation'],
  ['accreditation', 'accreditation'],
  ['declarations', 'declarations'],
  ['text-books', 'text-books'],
  ['transfer-certificate', 'transfer-certificate'],
];

export default function CombinedCbseDisclosure() {
  return (
    <div className="cbse-combined-page">
      {sections.map(([section, id]) => (
        <MandatoryDisclosure key={section} section={section} sectionId={id} />
      ))}
    </div>
  );
}
