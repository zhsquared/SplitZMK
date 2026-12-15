function _bottom_case_walls_extrude_7_6_outline_fn(){
    return new CSG.Path2D([[89.55,-110.95],[148.45,-110.95]]).appendArc([148.95,-110.45],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([148.95,-106.7]).appendArc([149.45,-106.2],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([164.55,-106.2]).appendArc([165.05,-106.7],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([165.05,-108.075]).appendArc([165.55,-108.575],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([186.45,-108.575]).appendArc([186.95,-108.075],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([186.95,-30.175]).appendArc([186.45,-29.675],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([168.45,-29.675]).appendArc([167.95,-29.175],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([167.95,-27.8]).appendArc([167.45,-27.3],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([149.45,-27.3]).appendArc([148.95,-26.8],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([148.95,-25.425]).appendArc([148.45,-24.925],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([127.55,-24.925]).appendArc([127.05,-25.425],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([127.05,-26.8]).appendArc([126.55,-27.3],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([108.55,-27.3]).appendArc([108.05,-27.8],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([108.05,-31.55]).appendArc([107.55,-32.05],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([89.55,-32.05]).appendArc([89.05,-32.55],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([89.05,-110.45]).appendArc([89.55,-110.95],{"radius":0.5,"clockwise":false,"large":false}).close().innerToCAG()
.subtract(
    new CSG.Path2D([[90.25,-109.75],[147.75,-109.75]]).appendPoint([147.75,-105.5]).appendArc([148.25,-105],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([165.75,-105]).appendArc([166.25,-105.5],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([166.25,-107.375]).appendPoint([185.75,-107.375]).appendPoint([185.75,-30.875]).appendPoint([167.25,-30.875]).appendArc([166.75,-30.375],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([166.75,-28.5]).appendPoint([148.25,-28.5]).appendArc([147.75,-28],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([147.75,-26.125]).appendPoint([128.25,-26.125]).appendPoint([128.25,-28]).appendArc([127.75,-28.5],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([109.25,-28.5]).appendPoint([109.25,-32.75]).appendArc([108.75,-33.25],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([90.25,-33.25]).appendPoint([90.25,-109.75]).close().innerToCAG()
).extrude({ offset: [0, 0, 7.6] });
}


function _usb_wall_cutout_extrude_7_6_outline_fn(){
    return new CSG.Path2D([[112.5,-111.95],[125.5,-111.95]]).appendPoint([125.5,-107.05]).appendPoint([112.5,-107.05]).appendPoint([112.5,-111.95]).close().innerToCAG()
.extrude({ offset: [0, 0, 7.6] });
}


function _power_switch_wall_cutout_extrude_7_6_outline_fn(){
    return new CSG.Path2D([[88.05,-92],[92.95,-92]]).appendPoint([92.95,-83]).appendPoint([88.05,-83]).appendPoint([88.05,-92]).close().innerToCAG()
.extrude({ offset: [0, 0, 7.6] });
}


function _bottom_case_outer_outline_extrude_1_outline_fn(){
    return new CSG.Path2D([[89.55,-110.95],[148.45,-110.95]]).appendArc([148.95,-110.45],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([148.95,-106.7]).appendArc([149.45,-106.2],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([164.55,-106.2]).appendArc([165.05,-106.7],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([165.05,-108.075]).appendArc([165.55,-108.575],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([186.45,-108.575]).appendArc([186.95,-108.075],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([186.95,-30.175]).appendArc([186.45,-29.675],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([168.45,-29.675]).appendArc([167.95,-29.175],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([167.95,-27.8]).appendArc([167.45,-27.3],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([149.45,-27.3]).appendArc([148.95,-26.8],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([148.95,-25.425]).appendArc([148.45,-24.925],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([127.55,-24.925]).appendArc([127.05,-25.425],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([127.05,-26.8]).appendArc([126.55,-27.3],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([108.55,-27.3]).appendArc([108.05,-27.8],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([108.05,-31.55]).appendArc([107.55,-32.05],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([89.55,-32.05]).appendArc([89.05,-32.55],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([89.05,-110.45]).appendArc([89.55,-110.95],{"radius":0.5,"clockwise":false,"large":false}).close().innerToCAG()
.extrude({ offset: [0, 0, 1] });
}


function _screws_extrude_1_outline_fn(){
    return CAG.circle({"center":[166.5,-84.05],"radius":1.1})
.union(
    CAG.circle({"center":[166.468,-48.986],"radius":1.1})
).union(
    CAG.circle({"center":[166.5,-62.25],"radius":1.1})
).union(
    CAG.circle({"center":[109.5,-85],"radius":1.1})
).union(
    CAG.circle({"center":[109.5,-48],"radius":1.1})
).extrude({ offset: [0, 0, 1] });
}


function _reset_hole_extrude_1_outline_fn(){
    return CAG.circle({"center":[113.28,-107.55],"radius":1})
.extrude({ offset: [0, 0, 1] });
}


function _battery_ribs_extrude_1_outline_fn(){
    return new CSG.Path2D([[116.9,-85.475],[123,-85.475]]).appendPoint([123,-84.675]).appendPoint([117.7,-84.675]).appendPoint([117.7,-34.075]).appendPoint([158.3,-34.075]).appendPoint([158.3,-84.675]).appendPoint([153,-84.675]).appendPoint([153,-85.475]).appendPoint([159.1,-85.475]).appendPoint([159.1,-33.275]).appendPoint([116.9,-33.275]).appendPoint([116.9,-85.475]).close().innerToCAG()
.extrude({ offset: [0, 0, 1] });
}




                function splitzmk_left_tray_case_fn() {
                    

                // creating part 0 of case splitzmk_left_tray
                let splitzmk_left_tray__part_0 = _bottom_case_walls_extrude_7_6_outline_fn();

                // make sure that rotations are relative
                let splitzmk_left_tray__part_0_bounds = splitzmk_left_tray__part_0.getBounds();
                let splitzmk_left_tray__part_0_x = splitzmk_left_tray__part_0_bounds[0].x + (splitzmk_left_tray__part_0_bounds[1].x - splitzmk_left_tray__part_0_bounds[0].x) / 2
                let splitzmk_left_tray__part_0_y = splitzmk_left_tray__part_0_bounds[0].y + (splitzmk_left_tray__part_0_bounds[1].y - splitzmk_left_tray__part_0_bounds[0].y) / 2
                splitzmk_left_tray__part_0 = translate([-splitzmk_left_tray__part_0_x, -splitzmk_left_tray__part_0_y, 0], splitzmk_left_tray__part_0);
                splitzmk_left_tray__part_0 = rotate([0,0,0], splitzmk_left_tray__part_0);
                splitzmk_left_tray__part_0 = translate([splitzmk_left_tray__part_0_x, splitzmk_left_tray__part_0_y, 0], splitzmk_left_tray__part_0);

                splitzmk_left_tray__part_0 = translate([-75,0,0], splitzmk_left_tray__part_0);
                let result = splitzmk_left_tray__part_0;
                
            

                // creating part 1 of case splitzmk_left_tray
                let splitzmk_left_tray__part_1 = _usb_wall_cutout_extrude_7_6_outline_fn();

                // make sure that rotations are relative
                let splitzmk_left_tray__part_1_bounds = splitzmk_left_tray__part_1.getBounds();
                let splitzmk_left_tray__part_1_x = splitzmk_left_tray__part_1_bounds[0].x + (splitzmk_left_tray__part_1_bounds[1].x - splitzmk_left_tray__part_1_bounds[0].x) / 2
                let splitzmk_left_tray__part_1_y = splitzmk_left_tray__part_1_bounds[0].y + (splitzmk_left_tray__part_1_bounds[1].y - splitzmk_left_tray__part_1_bounds[0].y) / 2
                splitzmk_left_tray__part_1 = translate([-splitzmk_left_tray__part_1_x, -splitzmk_left_tray__part_1_y, 0], splitzmk_left_tray__part_1);
                splitzmk_left_tray__part_1 = rotate([0,0,0], splitzmk_left_tray__part_1);
                splitzmk_left_tray__part_1 = translate([splitzmk_left_tray__part_1_x, splitzmk_left_tray__part_1_y, 0], splitzmk_left_tray__part_1);

                splitzmk_left_tray__part_1 = translate([-75,0,0], splitzmk_left_tray__part_1);
                result = result.subtract(splitzmk_left_tray__part_1);
                
            

                // creating part 2 of case splitzmk_left_tray
                let splitzmk_left_tray__part_2 = _power_switch_wall_cutout_extrude_7_6_outline_fn();

                // make sure that rotations are relative
                let splitzmk_left_tray__part_2_bounds = splitzmk_left_tray__part_2.getBounds();
                let splitzmk_left_tray__part_2_x = splitzmk_left_tray__part_2_bounds[0].x + (splitzmk_left_tray__part_2_bounds[1].x - splitzmk_left_tray__part_2_bounds[0].x) / 2
                let splitzmk_left_tray__part_2_y = splitzmk_left_tray__part_2_bounds[0].y + (splitzmk_left_tray__part_2_bounds[1].y - splitzmk_left_tray__part_2_bounds[0].y) / 2
                splitzmk_left_tray__part_2 = translate([-splitzmk_left_tray__part_2_x, -splitzmk_left_tray__part_2_y, 0], splitzmk_left_tray__part_2);
                splitzmk_left_tray__part_2 = rotate([0,0,0], splitzmk_left_tray__part_2);
                splitzmk_left_tray__part_2 = translate([splitzmk_left_tray__part_2_x, splitzmk_left_tray__part_2_y, 0], splitzmk_left_tray__part_2);

                splitzmk_left_tray__part_2 = translate([-75,0,0], splitzmk_left_tray__part_2);
                result = result.subtract(splitzmk_left_tray__part_2);
                
            

                // creating part 3 of case splitzmk_left_tray
                let splitzmk_left_tray__part_3 = _bottom_case_outer_outline_extrude_1_outline_fn();

                // make sure that rotations are relative
                let splitzmk_left_tray__part_3_bounds = splitzmk_left_tray__part_3.getBounds();
                let splitzmk_left_tray__part_3_x = splitzmk_left_tray__part_3_bounds[0].x + (splitzmk_left_tray__part_3_bounds[1].x - splitzmk_left_tray__part_3_bounds[0].x) / 2
                let splitzmk_left_tray__part_3_y = splitzmk_left_tray__part_3_bounds[0].y + (splitzmk_left_tray__part_3_bounds[1].y - splitzmk_left_tray__part_3_bounds[0].y) / 2
                splitzmk_left_tray__part_3 = translate([-splitzmk_left_tray__part_3_x, -splitzmk_left_tray__part_3_y, 0], splitzmk_left_tray__part_3);
                splitzmk_left_tray__part_3 = rotate([0,0,0], splitzmk_left_tray__part_3);
                splitzmk_left_tray__part_3 = translate([splitzmk_left_tray__part_3_x, splitzmk_left_tray__part_3_y, 0], splitzmk_left_tray__part_3);

                splitzmk_left_tray__part_3 = translate([-75,0,0], splitzmk_left_tray__part_3);
                result = result.union(splitzmk_left_tray__part_3);
                
            

                // creating part 4 of case splitzmk_left_tray
                let splitzmk_left_tray__part_4 = _screws_extrude_1_outline_fn();

                // make sure that rotations are relative
                let splitzmk_left_tray__part_4_bounds = splitzmk_left_tray__part_4.getBounds();
                let splitzmk_left_tray__part_4_x = splitzmk_left_tray__part_4_bounds[0].x + (splitzmk_left_tray__part_4_bounds[1].x - splitzmk_left_tray__part_4_bounds[0].x) / 2
                let splitzmk_left_tray__part_4_y = splitzmk_left_tray__part_4_bounds[0].y + (splitzmk_left_tray__part_4_bounds[1].y - splitzmk_left_tray__part_4_bounds[0].y) / 2
                splitzmk_left_tray__part_4 = translate([-splitzmk_left_tray__part_4_x, -splitzmk_left_tray__part_4_y, 0], splitzmk_left_tray__part_4);
                splitzmk_left_tray__part_4 = rotate([0,0,0], splitzmk_left_tray__part_4);
                splitzmk_left_tray__part_4 = translate([splitzmk_left_tray__part_4_x, splitzmk_left_tray__part_4_y, 0], splitzmk_left_tray__part_4);

                splitzmk_left_tray__part_4 = translate([-75,0,0], splitzmk_left_tray__part_4);
                result = result.subtract(splitzmk_left_tray__part_4);
                
            

                // creating part 5 of case splitzmk_left_tray
                let splitzmk_left_tray__part_5 = _reset_hole_extrude_1_outline_fn();

                // make sure that rotations are relative
                let splitzmk_left_tray__part_5_bounds = splitzmk_left_tray__part_5.getBounds();
                let splitzmk_left_tray__part_5_x = splitzmk_left_tray__part_5_bounds[0].x + (splitzmk_left_tray__part_5_bounds[1].x - splitzmk_left_tray__part_5_bounds[0].x) / 2
                let splitzmk_left_tray__part_5_y = splitzmk_left_tray__part_5_bounds[0].y + (splitzmk_left_tray__part_5_bounds[1].y - splitzmk_left_tray__part_5_bounds[0].y) / 2
                splitzmk_left_tray__part_5 = translate([-splitzmk_left_tray__part_5_x, -splitzmk_left_tray__part_5_y, 0], splitzmk_left_tray__part_5);
                splitzmk_left_tray__part_5 = rotate([0,0,0], splitzmk_left_tray__part_5);
                splitzmk_left_tray__part_5 = translate([splitzmk_left_tray__part_5_x, splitzmk_left_tray__part_5_y, 0], splitzmk_left_tray__part_5);

                splitzmk_left_tray__part_5 = translate([-75,0,0], splitzmk_left_tray__part_5);
                result = result.subtract(splitzmk_left_tray__part_5);
                
            

                // creating part 6 of case splitzmk_left_tray
                let splitzmk_left_tray__part_6 = _battery_ribs_extrude_1_outline_fn();

                // make sure that rotations are relative
                let splitzmk_left_tray__part_6_bounds = splitzmk_left_tray__part_6.getBounds();
                let splitzmk_left_tray__part_6_x = splitzmk_left_tray__part_6_bounds[0].x + (splitzmk_left_tray__part_6_bounds[1].x - splitzmk_left_tray__part_6_bounds[0].x) / 2
                let splitzmk_left_tray__part_6_y = splitzmk_left_tray__part_6_bounds[0].y + (splitzmk_left_tray__part_6_bounds[1].y - splitzmk_left_tray__part_6_bounds[0].y) / 2
                splitzmk_left_tray__part_6 = translate([-splitzmk_left_tray__part_6_x, -splitzmk_left_tray__part_6_y, 0], splitzmk_left_tray__part_6);
                splitzmk_left_tray__part_6 = rotate([0,0,0], splitzmk_left_tray__part_6);
                splitzmk_left_tray__part_6 = translate([splitzmk_left_tray__part_6_x, splitzmk_left_tray__part_6_y, 0], splitzmk_left_tray__part_6);

                splitzmk_left_tray__part_6 = translate([-75,0,1], splitzmk_left_tray__part_6);
                result = result.union(splitzmk_left_tray__part_6);
                
            
                    return result;
                }
            
            
        
            function main() {
                return splitzmk_left_tray_case_fn();
            }

        