import type { AmenityGroup } from "@/types/listing";

export default function AmenityList({ groups }: { groups: AmenityGroup[] }) {
  return (
    <div className="space-y-6">
      {groups.map((group, gi) => (
        <div key={gi}>
          {groups.length > 1 && (
            <h4 className="font-semibold text-gray-700 mb-3">{group.title}</h4>
          )}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {group.amenities.map((amenity, ai) => (
              <div key={ai} className="flex items-center gap-2 text-gray-700">
                <span className="text-gray-400">✓</span>
                <span className="text-sm">{amenity.title}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
