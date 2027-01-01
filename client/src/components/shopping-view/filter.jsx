import { filterOptions } from "@/config";
import { Fragment } from "react";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "../ui/separator";
import { SlidersHorizontal } from "lucide-react";
function ProductFilter({ filters, handleFilter }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-200/40">
      {/* Header */}
      <div className="border-b border-slate-100 bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Filters</h2>
            <p className="mt-1 text-sm text-blue-100">
              Find your perfect product
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
            <SlidersHorizontal className="h-5 w-5 text-white" />
          </div>
        </div>
      </div>

      {/* Filter Options */}
      <div className="space-y-5 p-5">
        {Object.keys(filterOptions).map((keyItem) => (
          <Fragment key={keyItem}>
            <div>
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-700">
                {keyItem}
              </h3>

              <div className="grid gap-2">
                {filterOptions[keyItem].map((option) => (
                  <Label
                    key={option.id}
                    className="group flex cursor-pointer items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 transition-all duration-200 hover:border-blue-100 hover:bg-blue-50"
                  >
                    <Checkbox
                      className="
                      h-5 w-5 rounded-md border-slate-300
                      shadow-sm transition-all
                      data-[state=checked]:border-blue-600
                      data-[state=checked]:bg-blue-600
                      data-[state=checked]:text-white
                      focus-visible:ring-2
                      focus-visible:ring-blue-500
                      focus-visible:ring-offset-2
                    "
                      checked={
                        filters &&
                        Object.keys(filters).length > 0 &&
                        filters[keyItem] &&
                        filters[keyItem].indexOf(option.id) > -1
                      }
                      onCheckedChange={() => handleFilter(keyItem, option.id)}
                    />

                    <span className="text-sm font-medium text-slate-600 transition-colors group-hover:text-blue-700">
                      {option.label}
                    </span>
                  </Label>
                ))}
              </div>
            </div>

            <Separator className="bg-slate-100" />
          </Fragment>
        ))}
      </div>

      {/* Footer */}
      <div className="border-t border-slate-100 bg-slate-50 px-5 py-3">
        <p className="text-center text-xs font-medium text-slate-400">
          Refine your search to find the right product
        </p>
      </div>
    </div>
  );
}

export default ProductFilter;
