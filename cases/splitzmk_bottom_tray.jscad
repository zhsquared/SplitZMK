function _bottom_case_walls_extrude_6_6_outline_fn(){
    return new CSG.Path2D([[89.55,-110.95],[148.45,-110.95]]).appendArc([148.95,-110.45],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([148.95,-106.7]).appendArc([149.45,-106.2],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([164.55,-106.2]).appendArc([165.05,-106.7],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([165.05,-108.075]).appendArc([165.55,-108.575],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([186.45,-108.575]).appendArc([186.95,-108.075],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([186.95,-94.575]).appendArc([187.45,-94.075],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([206.8,-94.075]).appendArc([207.3,-93.575],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([207.3,-33.075]).appendArc([206.8,-32.575],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([187.45,-32.575]).appendArc([186.95,-32.075],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([186.95,-30.175]).appendArc([186.45,-29.675],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([168.45,-29.675]).appendArc([167.95,-29.175],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([167.95,-27.8]).appendArc([167.45,-27.3],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([149.45,-27.3]).appendArc([148.95,-26.8],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([148.95,-25.425]).appendArc([148.45,-24.925],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([127.55,-24.925]).appendArc([127.05,-25.425],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([127.05,-26.8]).appendArc([126.55,-27.3],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([108.55,-27.3]).appendArc([108.05,-27.8],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([108.05,-31.55]).appendArc([107.55,-32.05],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([89.55,-32.05]).appendArc([89.05,-32.55],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([89.05,-110.45]).appendArc([89.55,-110.95],{"radius":0.5,"clockwise":false,"large":false}).close().innerToCAG()
.subtract(
    new CSG.Path2D([[90.25,-109.75],[147.75,-109.75]]).appendPoint([147.75,-105.5]).appendArc([148.25,-105],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([165.75,-105]).appendArc([166.25,-105.5],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([166.25,-107.375]).appendPoint([185.75,-107.375]).appendPoint([185.75,-93.375]).appendArc([186.25,-92.875],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([206.1,-92.875]).appendPoint([206.1,-33.775]).appendPoint([186.25,-33.775]).appendArc([185.75,-33.275],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([185.75,-30.875]).appendPoint([167.25,-30.875]).appendArc([166.75,-30.375],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([166.75,-28.5]).appendPoint([148.25,-28.5]).appendArc([147.75,-28],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([147.75,-26.125]).appendPoint([128.25,-26.125]).appendPoint([128.25,-28]).appendArc([127.75,-28.5],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([109.25,-28.5]).appendPoint([109.25,-32.75]).appendArc([108.75,-33.25],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([90.25,-33.25]).appendPoint([90.25,-109.75]).close().innerToCAG()
).extrude({ offset: [0, 0, 6.6] });
}


function _mcu_wall_cutout_extrude_2_2_outline_fn(){
    return new CSG.Path2D([[191.779,-62.075],[199.779,-62.075]]).appendPoint([199.779,-19.175]).appendPoint([191.779,-19.175]).appendPoint([191.779,-62.075]).close().innerToCAG()
.extrude({ offset: [0, 0, 2.2] });
}


function _bottom_case_outer_outline_extrude_1_outline_fn(){
    return new CSG.Path2D([[89.55,-110.95],[148.45,-110.95]]).appendArc([148.95,-110.45],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([148.95,-106.7]).appendArc([149.45,-106.2],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([164.55,-106.2]).appendArc([165.05,-106.7],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([165.05,-108.075]).appendArc([165.55,-108.575],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([186.45,-108.575]).appendArc([186.95,-108.075],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([186.95,-94.575]).appendArc([187.45,-94.075],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([206.8,-94.075]).appendArc([207.3,-93.575],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([207.3,-33.075]).appendArc([206.8,-32.575],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([187.45,-32.575]).appendArc([186.95,-32.075],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([186.95,-30.175]).appendArc([186.45,-29.675],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([168.45,-29.675]).appendArc([167.95,-29.175],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([167.95,-27.8]).appendArc([167.45,-27.3],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([149.45,-27.3]).appendArc([148.95,-26.8],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([148.95,-25.425]).appendArc([148.45,-24.925],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([127.55,-24.925]).appendArc([127.05,-25.425],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([127.05,-26.8]).appendArc([126.55,-27.3],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([108.55,-27.3]).appendArc([108.05,-27.8],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([108.05,-31.55]).appendArc([107.55,-32.05],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([89.55,-32.05]).appendArc([89.05,-32.55],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([89.05,-110.45]).appendArc([89.55,-110.95],{"radius":0.5,"clockwise":false,"large":false}).close().innerToCAG()
.extrude({ offset: [0, 0, 1] });
}


function _screws_extrude_1_outline_fn(){
    return CAG.circle({"center":[144,-106],"radius":1.1})
.union(
    CAG.circle({"center":[113,-106],"radius":1.1})
).union(
    CAG.circle({"center":[166.468,-48.986],"radius":1.1})
).union(
    CAG.circle({"center":[147.5,-62.25],"radius":1.1})
).union(
    CAG.circle({"center":[109.5,-86],"radius":1.1})
).union(
    CAG.circle({"center":[109.5,-48],"radius":1.1})
).extrude({ offset: [0, 0, 1] });
}




                function splitzmk_bottom_tray_case_fn() {
                    

                // creating part 0 of case splitzmk_bottom_tray
                let splitzmk_bottom_tray__part_0 = _bottom_case_walls_extrude_6_6_outline_fn();

                // make sure that rotations are relative
                let splitzmk_bottom_tray__part_0_bounds = splitzmk_bottom_tray__part_0.getBounds();
                let splitzmk_bottom_tray__part_0_x = splitzmk_bottom_tray__part_0_bounds[0].x + (splitzmk_bottom_tray__part_0_bounds[1].x - splitzmk_bottom_tray__part_0_bounds[0].x) / 2
                let splitzmk_bottom_tray__part_0_y = splitzmk_bottom_tray__part_0_bounds[0].y + (splitzmk_bottom_tray__part_0_bounds[1].y - splitzmk_bottom_tray__part_0_bounds[0].y) / 2
                splitzmk_bottom_tray__part_0 = translate([-splitzmk_bottom_tray__part_0_x, -splitzmk_bottom_tray__part_0_y, 0], splitzmk_bottom_tray__part_0);
                splitzmk_bottom_tray__part_0 = rotate([0,0,0], splitzmk_bottom_tray__part_0);
                splitzmk_bottom_tray__part_0 = translate([splitzmk_bottom_tray__part_0_x, splitzmk_bottom_tray__part_0_y, 0], splitzmk_bottom_tray__part_0);

                splitzmk_bottom_tray__part_0 = translate([-75,0,0], splitzmk_bottom_tray__part_0);
                let result = splitzmk_bottom_tray__part_0;
                
            

                // creating part 1 of case splitzmk_bottom_tray
                let splitzmk_bottom_tray__part_1 = _mcu_wall_cutout_extrude_2_2_outline_fn();

                // make sure that rotations are relative
                let splitzmk_bottom_tray__part_1_bounds = splitzmk_bottom_tray__part_1.getBounds();
                let splitzmk_bottom_tray__part_1_x = splitzmk_bottom_tray__part_1_bounds[0].x + (splitzmk_bottom_tray__part_1_bounds[1].x - splitzmk_bottom_tray__part_1_bounds[0].x) / 2
                let splitzmk_bottom_tray__part_1_y = splitzmk_bottom_tray__part_1_bounds[0].y + (splitzmk_bottom_tray__part_1_bounds[1].y - splitzmk_bottom_tray__part_1_bounds[0].y) / 2
                splitzmk_bottom_tray__part_1 = translate([-splitzmk_bottom_tray__part_1_x, -splitzmk_bottom_tray__part_1_y, 0], splitzmk_bottom_tray__part_1);
                splitzmk_bottom_tray__part_1 = rotate([0,0,0], splitzmk_bottom_tray__part_1);
                splitzmk_bottom_tray__part_1 = translate([splitzmk_bottom_tray__part_1_x, splitzmk_bottom_tray__part_1_y, 0], splitzmk_bottom_tray__part_1);

                splitzmk_bottom_tray__part_1 = translate([-75,0,1], splitzmk_bottom_tray__part_1);
                result = result.subtract(splitzmk_bottom_tray__part_1);
                
            

                // creating part 2 of case splitzmk_bottom_tray
                let splitzmk_bottom_tray__part_2 = _bottom_case_outer_outline_extrude_1_outline_fn();

                // make sure that rotations are relative
                let splitzmk_bottom_tray__part_2_bounds = splitzmk_bottom_tray__part_2.getBounds();
                let splitzmk_bottom_tray__part_2_x = splitzmk_bottom_tray__part_2_bounds[0].x + (splitzmk_bottom_tray__part_2_bounds[1].x - splitzmk_bottom_tray__part_2_bounds[0].x) / 2
                let splitzmk_bottom_tray__part_2_y = splitzmk_bottom_tray__part_2_bounds[0].y + (splitzmk_bottom_tray__part_2_bounds[1].y - splitzmk_bottom_tray__part_2_bounds[0].y) / 2
                splitzmk_bottom_tray__part_2 = translate([-splitzmk_bottom_tray__part_2_x, -splitzmk_bottom_tray__part_2_y, 0], splitzmk_bottom_tray__part_2);
                splitzmk_bottom_tray__part_2 = rotate([0,0,0], splitzmk_bottom_tray__part_2);
                splitzmk_bottom_tray__part_2 = translate([splitzmk_bottom_tray__part_2_x, splitzmk_bottom_tray__part_2_y, 0], splitzmk_bottom_tray__part_2);

                splitzmk_bottom_tray__part_2 = translate([-75,0,0], splitzmk_bottom_tray__part_2);
                result = result.union(splitzmk_bottom_tray__part_2);
                
            

                // creating part 3 of case splitzmk_bottom_tray
                let splitzmk_bottom_tray__part_3 = _screws_extrude_1_outline_fn();

                // make sure that rotations are relative
                let splitzmk_bottom_tray__part_3_bounds = splitzmk_bottom_tray__part_3.getBounds();
                let splitzmk_bottom_tray__part_3_x = splitzmk_bottom_tray__part_3_bounds[0].x + (splitzmk_bottom_tray__part_3_bounds[1].x - splitzmk_bottom_tray__part_3_bounds[0].x) / 2
                let splitzmk_bottom_tray__part_3_y = splitzmk_bottom_tray__part_3_bounds[0].y + (splitzmk_bottom_tray__part_3_bounds[1].y - splitzmk_bottom_tray__part_3_bounds[0].y) / 2
                splitzmk_bottom_tray__part_3 = translate([-splitzmk_bottom_tray__part_3_x, -splitzmk_bottom_tray__part_3_y, 0], splitzmk_bottom_tray__part_3);
                splitzmk_bottom_tray__part_3 = rotate([0,0,0], splitzmk_bottom_tray__part_3);
                splitzmk_bottom_tray__part_3 = translate([splitzmk_bottom_tray__part_3_x, splitzmk_bottom_tray__part_3_y, 0], splitzmk_bottom_tray__part_3);

                splitzmk_bottom_tray__part_3 = translate([-75,0,0], splitzmk_bottom_tray__part_3);
                result = result.subtract(splitzmk_bottom_tray__part_3);
                
            
                    return result;
                }
            
            
        
            function main() {
                return splitzmk_bottom_tray_case_fn();
            }

        