// Install complete game versions. An interrupted release must never replace
// a working copy. Isolate caches by path for shared static-hosting origins.
const CACHE_VERSION = 'v165';
const CACHE_TAG = 'v=165';
const scope = new URL(self.registration.scope);
const prefix = 'chalk-glory:'+scope.pathname+':';
const CACHE_NAME = prefix+CACHE_VERSION;

// Publishing adds hashes of the final files. A raw checkout also runs
// directly and checks versioned imports without requiring a build.
const coreHashes={"assets/analysis.css":"3ae61ba66ee8914217b5924339d8acad1cdf5459d42a25b53a5adfe64533fe8e","assets/apple-touch-icon.png":"11cb023d7e3989ad3aa86b3322047af12fed2cbabc1ab687942dc96362c695c6","assets/broadcast.css":"60ba5af7bb31fee965454e5fbad06cdabb420c3633237deee88dad2ee149b3f6","assets/cabinet.css":"bb871f3c385a17a942902a58e0c81466ccb32170511e31b957ec2730f10353c3","assets/calendar.css":"b094c7f16723e92e4f4288079d05008425c038e9e0fd6e1a7c28d47e7da99b11","assets/case.css":"3617a92c8716eeb7b70f2f13ea4ee5e12bc05972db954c6436c42414b3c155c7","assets/cast/bev_hype.webp":"d068afc2ec6009257ad196dac24efe01503c76cf1c8258d4055d59f9c9445289","assets/cast/bev_neutral.webp":"fb6cbc3eb7306f7f82e69a7cc9d13ef072e25db6dbfcfacd14db8e6550616d9f","assets/cast/bev_proud.webp":"91ce1ec12dff7b7280d76a1617d41630cf9f526e99280bc1dd6ec0cd2a1d27e3","assets/cast/bev_tease.webp":"b6f7956297a4724b9bdfae5de827cb72857e19cc0f74c16d96fbf1e9672596ae","assets/cast/kev_hype.webp":"088771932b9dd2622702839f71d35e63d9292b3bcc17e4c741c044ea885c8c21","assets/cast/kev_neutral.webp":"576e8f7879f6ab7ade48ab583382c1e0697575dfe664218d13c6d4fc754671ba","assets/cast/kev_proud.webp":"ed80e03dbb78b1ecc8c666a86d93175df86cc076558ef927450df22b3611326d","assets/cast/kev_tease.webp":"f3b96c95fa4c03debefc85bfbd78c2ae5174265b4dc067b35f082e3014323507","assets/cast/trev_hype.webp":"f605f9075637e92bb3823f27e2b2d9d19083030af9ac99e6347185e379184900","assets/cast/trev_neutral.webp":"41342e331f8482b9a0f27154c19339ec729e78304ddffe4dc80109693935942b","assets/cast/trev_proud.webp":"4f4c280523b6953f92bf8635798cbd25823bd881eab92279f2fbef91701b3919","assets/cast/trev_tease.webp":"415ff9db7a2322cd7b9ed0561b436666f46ace35bb35f4e0ecfcfcb909ba5195","assets/chalk-duel.css":"0b6a8b51c4eae2ce570b7f834432e28c41822bc0be434b5b1001f3efd968ab3b","assets/checks.css":"6e9a066f5b780cb85699742eb77dbbe562e271c0706b905da2b4274f45a53501","assets/club.css":"ff6e1d18f95333add78f1b826b755d7bab1037e9b6247be519a516a31f35999d","assets/coach.css":"64ec4ca09f07fa80d16e733514f54ba5ccd23032924cc33bc2009c4707559867","assets/coaching/three-throws.mp4":"797026167b73be7213078afe6d45c24be74d8f6d5b39f5d4b45e78868e4d3e1e","assets/commentary.css":"e54bfd8962d42e695066b6f13417d8592250cff5536303d7b2eee19ac246bf12","assets/drill-phone.css":"e60c55a30f71ef5be5c678cea5dc0f4986b8de3f2bc68b092a5cca952f74011f","assets/exhibition/ada.webp":"f83730271d0f26ef2a292df3762c713c85b3eb8d8b29e8c744142994c91f99b1","assets/exhibition/alf.webp":"501456a9c41ea4a96eb643335ad664e5a5f1e1433b0d576fa64585b1a3e18153","assets/exhibition/basil.webp":"6fe67276f9bc28bbdb1aba12d7125e5abe6a62c9dd3c7bb0345884e19c8cd722","assets/exhibition/brock.webp":"c1a85343f83fa7b4dd1c73a5fda076010f802bc2977c24f8d843c5785390c81b","assets/exhibition/chip.webp":"8b1c5be14de33c2553f7491b0204d95f0d4fa0c49fe5faae109272a07477605d","assets/exhibition/dino.webp":"0306ea004fcd2ce2c81fd4d12a30e8f7ca2c21b1040d580704098081391e43c2","assets/exhibition/dot.webp":"6e6d5465d126cd81f2e6813a507188de8ad13e9f90a0b4b662ecba6d4305c96b","assets/exhibition/eli.webp":"bd61dd59e43f5675b7da1331c4857a32ebcb488bf3dc2534408461897d43d194","assets/exhibition/ezra.webp":"299db7f783e6b81a32c05f41cca142d65dc6057ba81d78e5cc58c7402822c831","assets/exhibition/flash.webp":"720d8c6367ef3c5de657a1e5882dca98dc42645ce073c9f09f3db9661402bffc","assets/exhibition/flo.webp":"d7c347387c260ebc25107a574061cc805712b815836be4ac9283896a721b2ae0","assets/exhibition/frank.webp":"a48091bc67694e93a03e22f27c277ae037fc942d76e9396a7413de4bbae0ccc1","assets/exhibition/gauge.webp":"729bca17f78feb7a0122284b42ed5917cdfb8638a8c7774243e3e51a861210bd","assets/exhibition/gus.webp":"359a1efb4478afcdc119d5b2523757b5be3ffe8cdc1e986445f7df06d4426ccb","assets/exhibition/ice.webp":"d56be82461c65f601d74cba7c62d57171e666b3e3be4654244fa7310e6887bd6","assets/exhibition/ida.webp":"6dabfa58f328ceea06f3f8bfec1ab39e9bdd203ede252b6c94d62e780bb65877","assets/exhibition/ivy.webp":"66d1e82377e2f177ddb88f6580e1d039425ae663eb46c87d3c0d6b366401816e","assets/exhibition/joy.webp":"08e2c08123bfaa0a7b5320c616df12d0f68794a0bd10b13bc844a162d13d6d59","assets/exhibition/kit.webp":"2230240bc69dc4a01d211dd692f272ccd5b0e12e8a1372845f899e8892f9b023","assets/exhibition/len.webp":"05a2c3314de4998ddb4080fe7b61b668e3f0704e49379120cb8090f7191990cc","assets/exhibition/lex.webp":"ae607175f174ee06aeb26a289e536fcbf0ebb920029e8f3debf96c4b195ef850","assets/exhibition/marge.webp":"f915c67f1fb0a87b3defa9fc80989b2e7197a408fc475983ea60246ccf7be9b6","assets/exhibition/mo.webp":"2236c6f17feb0ca1803570466894726564d4c741ff0a6f027b776e3cf38c21c5","assets/exhibition/nell.webp":"982fc4dbe161fed229e4fd2200db8a958e014eb126ace62920d5b5228e278205","assets/exhibition/nora.webp":"5d19a870a48eec0aab7023e1f5c19af8c1d5bf849632240ec8e8210d7d170a12","assets/exhibition/pat.webp":"f1c9650cc65e0f577443f0caf1f46e8d13affeb9762ce55f1aae9d83dd677f44","assets/exhibition/pearl.webp":"9c3777af8f98a115cc0b5996107256a00ed173a2b7ca7f113319cb5596a92c3f","assets/exhibition/pip.webp":"682cc0c3fd83aaca32a3947a74a78addf0354205dbeb776d4382425f1ccfdbd0","assets/exhibition/raf.webp":"d7e1ab59428dd00341c22054baf72103a37b5c5a5ecce535b807b0e511609607","assets/exhibition/reg.webp":"f55299f6d49f0215f51fc987c80fcc084cad818489c0831ba3cf846bb757648b","assets/exhibition/remy.webp":"7b59fc6db68f88eb86abdd6a42c53a9be5a5cd54f6a2a4ce6d1873712c2c3808","assets/exhibition/rhea.webp":"109632f4d68f8c9d519b909033abf94574701ad060a4ea705bf762b91963e443","assets/exhibition/riff.webp":"39ef4ab0f36901f9eaeabbdbffdee54000a42f4667dbc53a8ae7c2a158c122c2","assets/exhibition/rory.webp":"af49561e89230d6291b0afba05220d70f3eb1add4e4a56fb79920dd61b5ab947","assets/exhibition/sal.webp":"57e7f2d4f1114019675c05dad5dca41916f54683326aaa9d3fbcf94f34f6a6a9","assets/exhibition/sid.webp":"368ab6806e5dc9ded7e0e89550edb113bba013de8cd2c1ca68a9778a9fc801d9","assets/exhibition/silk.webp":"eab647766d327abf2f4f474b155589304905d90bb30313981bfdf8383be08d7c","assets/exhibition/stan.webp":"d2a00ae0ec951a68a0d1b14fdef5bc87b80edc79b4fa71e59d2472dcf7af6eb5","assets/exhibition/tess.webp":"2ec6d14ecce0067e7c761ab1df2529f8d28bc431067b7ad5441baf8ac460096f","assets/exhibition/vera.webp":"ad5e0486ef6377ff0690a35b4e15a30d60712dd9b08a1b52732544eb6bb262aa","assets/exhibition/vito.webp":"a48a89c6cbf901304ba3a6e216b43c35bdc8bf58df2811de6649283f958544ea","assets/exhibition/zap.webp":"1836b077c2574868116d295353d5f86ad8017f94898873b4ad23ec81eba22d1a","assets/favicon.svg":"e26715a989a50206b8c28c0581577c686ebc8355cf0f09d86701a124dcba4798","assets/film-room.css":"0c6ca384f2184ae12ebc841a1a1734fa35e8c93780f1b5d9de3840f185a2a7f1","assets/finish-class.css":"efc0ba88b0a53665c0d52a64d8c7f726ac9cd18e76bd38a87b17fe701af698b9","assets/finish.css":"b2b852d629790921c0a8c705091c505d1fa80d65d919efe0b16ef2d02d91f293","assets/first-visit.css":"eb05c76b77f671085dfa4de4723faccd812c48c30d9f36aea4f1435aa866fb96","assets/foyer.css":"78eaec30151896ee068dcbf393909d26739d16ad74088980b6ab43ef49a9ea59","assets/gear.css":"054f645d31111bb2477da1379793073b06cfa286443117fe61fbc1c08b443ec6","assets/hold.css":"3d7fc05f93e3db74b9b9b9683306591f4fecda59edc4fe1e31cceb09dc3a5ca8","assets/home-board.css":"f06d5b3444e90dc8d95d56606bf7e396fa07ef9ad852f3ad45bf6044672dd6c7","assets/home-spot.css":"d72d14a036752714c0dbd89252267632491fd165b7327e8c78a1a6e2db15bb8e","assets/icon-192.png":"96a6f19c7c75d4eff08854aa49740e251ad110b52111ee9d1b3631eda122d043","assets/icon-512.png":"0a1f555788278afee5da29964116f9c3b8b749d11ddf1c7bdc3dfe4d7203f68c","assets/lie.css":"a300d8b57f0a07e7793ff81347b569dd3fea35ada5fa6acc782e7c65374549a1","assets/locker.css":"98d2740908ea689c0a9796e8008d97af3be655bd0a52026be871482680e47b8a","assets/match.css":"f07a42c492a9c3a5605f6942668b46dd7a140f9c4aee6da0f422cdfaedaae5a1","assets/matchroom.css":"efe0da751e67293179884cc8f2a0682c7b28046bac2174f65048ae4dd81a168e","assets/matchroom/anton.woff2":"d0fa07ff63dd60cbc0e2f58e29c802dca2a5ae0276c999f59c6111ab7bbaec3b","assets/matchroom/arena.webp":"45ab1d864d1e5fde2bd5305b345297022986b5bd160d10034c9f7dc66530037b","assets/matchroom/ballroom.webp":"64088942b784e5b7c4b23e38750d480f2abd8b307d4fc39ea10af3cfe7a66d75","assets/matchroom/barlow-condensed.woff2":"3787a5a419171630e6890cfa47c4da067474d005cd0ff8dc11ec090fdc3ee2b8","assets/matchroom/blackpool.webp":"f5ce47fe14b554c22099afcee5d2ecc33ef62c86e963ac3580a9fc3db7ea8bd0","assets/matchroom/boards.webp":"b8265c2e5388ea5014eab086a49e621dbf8abebf37305ae3532d79525c5d2852","assets/matchroom/booth/gallery.webp":"358ce84c73eda9726e531adc0697a63e8a2617605749ae4493f8879c83f0d215","assets/matchroom/booth/pair.webp":"77c59b18b76d6bf70c6e4136b96aa9c39466b0298a2e0b22e196e1e087cb2faa","assets/matchroom/case.webp":"42cded46b4772c623130321386cb60faa0695c62b1bb3b6e64ca0139c61acb2a","assets/matchroom/caveat.woff2":"891951df5e8b5b0f0bc760d31375405e795c666b5add70437de12d4a6482b33f","assets/matchroom/club.webp":"a77ad27539b57542e7941703a8d6fc98c18ecc1c0261b839ab5fb15c0269d734","assets/matchroom/coast.webp":"69917fd510a4fa1b1c0c98a361705d9624267f03bf809b02e2ea204e88bab9aa","assets/matchroom/copper.webp":"804cfa7bd00580958f4792f366bbe6dbdbae85a2aa46e9b5f9a75abb8790a0ad","assets/matchroom/entrance.webp":"b21c88271dff77161f92ffd105cee1329ca17f78a9dbc141d59cc9e931a70139","assets/matchroom/europe.webp":"a821110403d96275bca4285c9f6d4a792a8822f8089132fbb343c87867ebb498","assets/matchroom/film-comeback.webp":"9beb5f63ac6834af86c728f10a72a55494b8a3d743c9f6b05faf96f31b443c9b","assets/matchroom/film-nine.webp":"b498c12a1465762c5f5819fc8565fec677d8ec5be9fbf69802abe44d7b03b355","assets/matchroom/film-wire.webp":"74e9de25f9c576fdfaf7504f4c194c21144962b48b376005fdac0f72b2efa6ae","assets/matchroom/flight.webp":"49b13d29dd1a9afe21f219f11a9e45207669c7e8bc8bc364b1d489ca56535c8b","assets/matchroom/fraunces.woff2":"0c1f61f79bbc1ee1676e9e84cc062066b4ec64ed48d29b9a18526da5aeab245b","assets/matchroom/gallery.webp":"71a97bf3f34f7e8352219e656c01fae16bfac2c8910ad9ae98c50f4cab437c54","assets/matchroom/grandstand.webp":"c3f71ff826d37419e2db9e6226d1a2244c4e3ed54751c4d1aea7938158ee8403","assets/matchroom/home.webp":"af3232b0b96920df43c63df22931165a92355f639f959f41963f668f69e9cb25","assets/matchroom/honours.webp":"7a5d040ade73a16196148cba2292ccfdfe53a326eaaf85550eeec3702a4a8890","assets/matchroom/jetbrains-mono.woff2":"18be452724bfdc236c074ca94a249a7f41a86752c7d04ab258ce9ed5651f6a7e","assets/matchroom/league.webp":"294f3f14666f9caaf47a325c6244a233d085ad12226be0222afbd21fb1560e35","assets/matchroom/manrope.woff2":"8c2def024c1bf31aacf3624ae3c4d701269b4ec3dc765c04830839f0d36b2d9e","assets/matchroom/marquee.webp":"9c59f241a2a65049d4faad37f348a952af305dab7312279d124cdd0de36aa4ab","assets/matchroom/masters.webp":"31151940e0b3de8e0463e65330c1725b86c6d33fa156f20926dbd9f215044855","assets/matchroom/medals.webp":"79eaf95d3d23521e6fb51791393b78b474583895b472a8ae49b6c9cb2e5e1731","assets/matchroom/palace.webp":"f6c1a4a5dc66cb9b3beedc59297dba40f693a547bdd19aff6cf3109d5a1995fc","assets/matchroom/pavilion.webp":"d1aaf86b47af1480ae881f49b3b6349e31694f583cea5799922a5ecf7a4805ac","assets/matchroom/podium.webp":"31ec83d6d7c06d429b8afbc66f49104a053547a1354b4c464905f0c6f4c836af","assets/matchroom/showtime.webp":"12b35fcacd114b7d35cfeba8784b33e762f0528a9f302c7cec63d709c7073878","assets/matchroom/skytower.webp":"20e6c1f62fa134772da96e6ed4811d20bb7bbb871bfd1f1aaf0d20f73e4d6dd5","assets/matchroom/snug.webp":"0cbd7b3e0150a4f503a31c2c72f3e1cf6b38974c610ff8f1c84bd22e59c51aa0","assets/matchroom/social.webp":"48d913a93e49b600be900942781db40626be8b185d45fabb16d2ff8aacc9e2e8","assets/matchroom/spares.webp":"7b8bba4def9029bae9a3b83cec1e74fc3bd75e7d81fe0eacc8bcbd4d9064043e","assets/matchroom/sunday.webp":"cf84bdc1687d3930e2f05e29637fec28bf2ddce35aa4902309ea9aa3dc7cfb1a","assets/matchroom/terrace.mp3":"e50ca0ae765715dee84100b55895ceddcd77741c32c10610f20b162973c5caf2","assets/matchroom/tokyo.webp":"d2537c74b4660ef8a964fb74d899ad231f63d0fa8f1b3b59b2d505dbbaa7a36a","assets/matchroom/tour.webp":"72ebd2ebab0f5f8c3df1fe632779fe319fa4c66df3dcc58ba50ac00292365be1","assets/matchroom/trophy.webp":"56226ce4c60e86c19db65c62e3cd5553fb6f9296b106c1e679b6c255bf255d4e","assets/matchroom/vegas.webp":"6de02144579811b612cfb068fd56efbbef2f5049c0a91314177149b8a4646b0e","assets/matchroom/walnut.webp":"133237ecea40688500d6b1382f93bd7d236a9a5ed0261d422769215d5256b8ec","assets/music/a1_east_end_rhodes.mp3":"2912fa9f7f01dc644b1b45e42b5ceadef72a69fcd8813eb68a61f1229f219fc8","assets/music/a2_velvet_b3_soul.mp3":"4e90ff6f7d3f2086bda92dfa616ca38792387c8752f8c406e7ea0a5928d2b8cc","assets/music/ambience/crowd.mp3":"f84daa9f8b206b66032ff58776f04cc16e6e8d0a8ce0b5d15d94a9a6af8533ed","assets/music/ambience/pub_ally_pally.mp3":"637f6099e59b4a641dd425fca1232a9d0e1621fb6bd7efa9e636596225c26f46","assets/music/ambience/pub_boozer.mp3":"e9c2d11ea452a4e9652eaa402d817e8d540217fad7f51da9e7dc886fbfc71d7e","assets/music/ambience/pub_league.mp3":"c9cdd95de0fcc8b3ac133bf0dc3eb16b8039e2637c736ccff75ce6d4a16ba859","assets/music/ambience/pub_sunday.mp3":"fe4394c58237ff8f68e60943003638f609739816825b49dddc5834dd97ff1d21","assets/music/b1_sunday_acoustic.mp3":"49742feabd4507a03af8d17d5367850821380fce2f05080f6fced80c02b9414b","assets/music/b2_mile_end_twotone.mp3":"499ddf222c8ec4a66c8b412745cd7b52e24eb65ce5dde4c37e1ed0c66e8152a4","assets/music/c1_velvet_80s_juke.mp3":"6cf0dfc33dbca0ef8c8fcc20a1606b45c206ef0177461dd401c78de6edc0a614","assets/music/c2_ally_pally_walkon.mp3":"b03dba7100ac07583c363bd02fc026c313031e8b5a591d035e47726bbe4f7653","assets/navigation.css":"bc078c5f624b359cffd687889d0f15c3f9a6741cd712892374ec8b2ca9eba308","assets/nights.css":"d7e5917531589f5dd9a77293e7ca25028088096ea08db84b980d9e966b0056f1","assets/oche-view.css":"83f923f2e66347ee780087815f787fc0da92befe9379ef0785e5c1a1b75cb8b3","assets/oche.css":"928521524f30d335e9f302acc9b1fb3fbc4a494c5ef86868bc25a4a253f30de4","assets/pad.css":"fcf7a7a000500d1cfb16f2c3282068294d63067ed6b77e783549f5026dd5c865","assets/play-miss.css":"06c4f376cebf5f4bda6e265ff1f58a5ac2202dade3e597b7af2df18632ce25a1","assets/players.css":"505549f40de9dc94df67c528cccea60fb490387fe61ae4dade2420c362aad77a","assets/players/dot.webp":"9f40902b35cd3b47b31ef70fec7141324dcb648cba99a4cb2f1eb6c2f9216c14","assets/players/lineup-01.webp":"423017db692acf1f3701ff4fd174d22c417d8a20979007b9e6816880023ab19b","assets/players/lineup-02.webp":"2b20920d0221e3fdee0bb499ee6b3931d32e0dd248e67c7fb4796396fbf19356","assets/players/lineup-03.webp":"da12404f5be42b2f2c41758cd16c81bc7cf311b56719784506e7c7a78352f206","assets/players/lineup-04.webp":"8e337f62b8e45864e2a269076fb50890bf768d98b91a0721b1019e3aae725983","assets/players/lineup-05.webp":"da27b488acac6ecc60eeb7f6f0662751306bc7d5900e141126251e0c10e64248","assets/players/lineup-06.webp":"c2e7bc04d93a2729ddd1c461dba06962b360025d35bcccc9605c2a4f376dae06","assets/players/lineup-07.webp":"e3d6217e06279eeb31f18399d2b28b6b77ac0dfcad970a635b3b00299a9f90fa","assets/players/lineup-08.webp":"71747bdd5921de1d5df2f73b1fb94f53e8c33f7b289c02639222e26cdee13e1b","assets/players/lineup-09.webp":"aa2478b37908144b932eb6778a3b5aca0dd12b93e2fd1983e216b300e69c0c5c","assets/players/lineup-10.webp":"41b3141d1efc68ac798bbbc67a699dd265bef2ac25aaf2668af600556553833f","assets/players/lineup-11.webp":"53a0ef4c5cd29fe9a65746b98aa0e365eec921e4f4885102519c1db2442210a0","assets/pocket.css":"620f4ac92c91d00d21d6ab5745bf84de69d3060d130b4bbfced9f6b7fd3f09ab","assets/range.css":"95cd1aa282596ae4e043328e5430a345b48635122543c276f4cb9668b996efb6","assets/rivals/big_dave.webp":"1f712abceb24cc8a12d5d32bd24edc862fa31ef265deef5c8239294db5357041","assets/rivals/nervy_nigel.webp":"04c1944c2750b55be572bcb3e509783e16ad989eb34ec99b2e1b018d7f0987af","assets/rivals/pub_shark.webp":"7096d8a5679ed48e45ad683a57988684fecb9805b0ffb00dfddcffcd367a8bc0","assets/rivals/steady_eddie.webp":"fe8a913b5c50d09910bd4bb0d0a5fc9a0aee93dce6589920cdd899f3350b5d76","assets/rivals/treble_hunter.webp":"05efdee9ea1db6b493c386043ecbbbd5d48bb528a7c71d07d4e1f13585c67dd4","assets/route-book.css":"e2ac621730b46ddd7f45b8f666f3d90a110026411de2c8385ce8343ed6041c31","assets/scorer.css":"8e3eddaf4db0c5ad49c15a80eb936fedc3b5f36a52ecc8c68e1803ec8603227e","assets/scouting.css":"2cf6910e46094e360f904336520125c353860a60c30fabac606e1676dc1a6def","assets/season.css":"92a790733da93a7dd4345e91b0e5e0b1501e50792edbc0b0602c98c7b4d2bd7a","assets/stance.css":"bdaa30454f02930b7f88a02abca6d89f08d322265232fd338bc31a523752a85e","assets/tour.css":"8755fc63e261772e715bd450c99369963f8fb1687343b7b3e6891be380399908","assets/treble-table.css":"b8b4dcb5627ff8a563eabcbc3dfa3c28a4674f28fc5426c88901fe198d2bbe53","assets/twenty.css":"a290f2260380b8a6d3d01b3ea384e9bcbbff610ec063a023bf7a49b20a65229d","assets/voice-digests.json":"be935a1f3163f8febe1e9a606998dc642c3c8da4ecdc3ea72fac8d4eb439816e","assets/walk.css":"edb2eb179cb7e084b1f368f3d5bd1d629acec563aaa51313e5a3de1521c9bcb2","assets/wire-call.css":"9f1c0c9661d6b12972bdef1e9d806fe63049bf01694be2a0056b13e4414efcf1","manifest.webmanifest":"4addd9637aee13d356aae333cb70faabcde692f2b8e151c06799e7b8e632221e","src/audio/broadcast.mjs":"3605d39c902e7cc2f8516c867d734beff385d40965afa7784fe7b1e25d1c7d85","src/audio/mix.mjs":"314b80c44b78a767f8955e72ab66229d76e403ac0792d58dcf459e61755402c0","src/audio/room.mjs":"b2c6cee518f17a039cf254ce84c076986874b3778cb58644cc5773de364f7736","src/audio/voices.mjs":"2411558fb6247232e65a18e0d6fcdcd18ebb2d2f7550cffc00c23cf761d3bf7a","src/bots.mjs":"2e69e37369392baf8218ef6f72ec6ba09bbe4c431229d9d109cd9a79fce5fc63","src/engine.mjs":"54746c6187b628091bce54758fa31defdc6e99adcae99b8f326dd9e871e742f6","src/game/academy.mjs":"f7b374a9c53a4108c3d846601ca94855543a2d1a76c0f94438bf27121261b879","src/game/actions.mjs":"2b74dfbf11dcaceb764985f0ee94e7b728611b86024eb49d68295b3864d0089c","src/game/black-white.mjs":"c9c3ac0c8d86af6e3ed4af553e25efbea2f366cbd04a666eb2a438788d01bec7","src/game/board-advice.mjs":"d845654710f3f8bc6f6952ed73db2731e2b2b02bd1b46fcb57121f4ed285d7cf","src/game/board-five.mjs":"f50e8cd95c631f0aed3b29b8b1b194a23ea594faae5a2fa5692052e705a96d36","src/game/board-handoff.mjs":"b2d4f294e3969a69ada796f160acbb7409dbb09c068f974af95b392fa03dcee7","src/game/board-routines.mjs":"703ef1ffc56b355aace07e60f3c121e17de6f216d19cdd7fbbc9df418df7af27","src/game/board-tracker.mjs":"a7c2f005170c76873615e7a2b486670716d432c47d96d59396a4f23a932201f1","src/game/calls.mjs":"dfb75790456de6577fba5c2d4910e68a35ffa03c79052051f8b41a4603b34679","src/game/campaign.mjs":"c452f78e75a68610305e48d936390912976b798841baf011ae86b768fb79900e","src/game/chalk-duel.mjs":"09ea8ab1ae309134c45a98e55a0803839ad8a06e5f9fbe6f79db330ddf03cad0","src/game/chase.mjs":"aaa14b2eb87cf62aa62826f4abc7d19be95d31cf4a2b2c7c9b4dab8cb13e640a","src/game/circuit.mjs":"af02e9cd557653b936ca3708ce11899daf1db69b529372084f02e99477940d11","src/game/closing-beds.mjs":"4eb8617b607cc067b27fb57fb67009d41e13bd5e382cb0ae82d8d96508e1e01c","src/game/coach-routines.mjs":"03e86d9167d694c79e135ad789c18e5e4855700718820a38d36a1475604521a6","src/game/coach-tape.mjs":"4414af888aa5b419c3a9534fb399009522b99e8474fe031ddb19cc969ad40f08","src/game/comeback.mjs":"169eced4b7c63e55a549ed44cd71ef2127a0dbf9a5e8f722362c3749fcd19d66","src/game/commentary.mjs":"ab9d7d759fc3aa3c66361b82227a55cd8062b680a20489fdc0b39f5f680b80c5","src/game/config.mjs":"21b97870c84a20823ca253520c59a7b6367c6d352f2ee09636223c732494cb68","src/game/delivery.mjs":"d9a4eac6a40ef835306dd828a90556ab2cbb1f712668667238ca16751e2e14b5","src/game/draws.mjs":"5c16206f2326b04a57a2141a20965d25d90d1fe3512d0d35be8d25a889ea7f2e","src/game/drill-book.mjs":"b16913974f8206634f93d7c60a4a4047e39560975b36db55bd15fa0a0a69c4bf","src/game/drill-checkout.mjs":"f5dcd6ac92c3cf9bda19823f458d76f7a1645538f4eca03f46dd0c8e252bb534","src/game/drill-clock.mjs":"c3e8be7ee0ae4adbb6605e6bf4d9dba044f5739b2637e0439a25c42b7b3e8ab9","src/game/drill-courses.mjs":"5e3ad8894efb165ae5357ca9f30628822304f863a93dd1693efe4f5ea4d9ad3b","src/game/drill-doubles.mjs":"ffedf90dc24a78fd0b5651c0e895047cf0b93c4788f4ca2de77d5282176ddfd1","src/game/drill-events.mjs":"ee3e5e35d923d082a568ac5dffe8bac4f7778d1a8f11bee0695bf0be396c6478","src/game/drill-finish.mjs":"1de2a46243b7b82e8103b855ea6e6e997e3a8339474499d9dc6b339d46f05fcb","src/game/drill-grid.mjs":"544104b9bb6c1f8fc9087aada5fa5e37931dabe3262269b5f2452ffe039aacac","src/game/drill-library.mjs":"e827b262cb1e574eb46e54aaf85955711c1b5133f0d28c3ab8239cfa497d3328","src/game/drill-metrics.mjs":"e184d29dca98bba12696899fdf46e3b79c5452468d4c61dbd2020b3c6b0321dd","src/game/drill-partner.mjs":"d767d2ba904373a7ae9382d41a633c83ecbe2e9acf4216bb1ec808dc9fd9195d","src/game/drill-routes.mjs":"23710a9ddc09e09736a515470bf41a06685625072e44649599ea2c8ddd67e520","src/game/drill-save.mjs":"8ca3ffe5412c8d4b1e0899016c320bdc8ecfb87bf1d17ef08cc2ec3754c45d78","src/game/drill-scoring.mjs":"e69769bf0f373fddc7771ef589590a51a2d569641ad07eb3c33d5d6058db4528","src/game/drill-session.mjs":"95be4b22a69909dbc341bac88b5679d4d2f647f347a1e2923ad1175a66978ccc","src/game/entry.mjs":"75e643eee23eed197e1293068788d66bed5e0a68167da946fba45172b30f3abe","src/game/exhibition.mjs":"3adf4de76c19edbbc566b2ce7b560d1804bfa6883a8f658edb6260ac9b89aabc","src/game/festival.mjs":"11ef6db6281ec0078544f952a747e8abd0f8a2ef880ed4ea40b8787ee2167dc0","src/game/field.mjs":"fc8b715952bd61ac7bd2182e6bc749ee5b67d9799cc816ec0ab0b5c720ea7999","src/game/film-geometry.mjs":"4dbebb44b6ba99acc8d1b06d72fd551e8a1bdbc5d4e8cf5895c21d4e195e8f78","src/game/film.mjs":"8d651ff3f033eb799571ea6ac8c6207fe345adbf440d18a78d7e728e65a91c1c","src/game/finish-course.mjs":"a5d79db3c0aacdd08171784831a3007c5c247cfd3d0dddefb30e3f399a69dcaa","src/game/finish-progress.mjs":"18d8aa2a8bce7938a3ed9a36b67edc4d4083b4b246b12dbd3e2743059e523dca","src/game/first-visit.mjs":"e596a52e96d3ca488258e46d5469488793f9f3a12f2d731ae99668bd6af0bb54","src/game/five-note.mjs":"15d369de7ee607f5f9ae1c758ac70c7eb146018bdc9047737ad5f1258e52af4f","src/game/footwork.mjs":"6dd72aa72adff542343088835658cfa754239e3f90a29461f920f4807083880b","src/game/form-book.mjs":"7860799dcecf119084bfc7f2d5fe5b7823e61033b3fcb9c06c98c9ced9e099f5","src/game/free-throw.mjs":"aa9a2fef77d3bf707bb0bfb34af2f0057ed2d38eb6e977d3be3da55f2ead4894","src/game/gestures.mjs":"60b94602a12eebe4ed302e4587facf14c61e613c6920da6bddfc8e8e0a4ba7a1","src/game/grouping.mjs":"1ff16171578ae808ff9d5cbfd16c69357377def4c6dad7950d37045747d2d488","src/game/hold.mjs":"7deb7ad9c93000163edbf5e8f65abbdfe8aad21f7470daef38e9c891b81e9626","src/game/home-bot.mjs":"4e3cde360aff92eccae51a72a76948b07070aa90c3cc1b786ea16914614a2694","src/game/home-mark.mjs":"c5b57bcc685af9c1393724cad3c20b77ef1c175de9f00b4c8ab30242a0a09d25","src/game/home-save.mjs":"0c90f74a999188aea0faae50c53c31f44f71d7db4a3e2df4ace9e299273d1cf7","src/game/houses.mjs":"bd16312e926793800046f567db668ca230d1caeb498f121fd88d846788218ec0","src/game/interval.mjs":"3445bd8f3ea2c94c0d5ea070a69c8b63fac9229ee95994712c84ee2eab35d805","src/game/last-dart.mjs":"30a02a370ac78b19206d8d7fffe64fe324d5929ffb62d339b8dee7af625d7538","src/game/lessons.mjs":"52e105902dca8612abb0aa5883f7fc7896acf37554854fca145daea365108b31","src/game/lie.mjs":"86d58dab1adf7866db0c021e4e60e9e520f681bdca52e00cfa166cc465ac6546","src/game/lingo.mjs":"9234fdef2d4e3fe571f212e5fc57ddfe16d95c43a2e2ec47530d60244ac6ccb6","src/game/locker.mjs":"331686a217de849233a4640be478604041ec18f4fba593308a6cdf64968fc0d0","src/game/markers.mjs":"4383ec284baa2064b6d8817a9988493c8f7a6a271c794abc7b86552a45125ba1","src/game/mastery.mjs":"e556b28b4c386568cd53c32d52118ba54535bae0729b56068268991664d71471","src/game/match-routine.mjs":"980ceee84206b262cbf8da5d6a06362ac72f76d556de1f41bf7d106d88254949","src/game/nearest.mjs":"56463e221bbd469ff569750db08642f5503527ad3ba7678460edfe34a6174440","src/game/orders.mjs":"321c5e2a2dcbe34adeb3a4f3f869010f23d28980e59eeea7c54abcac7386eed5","src/game/pad-input.mjs":"2c8ce1253d7e304e5146b20ba5c680ef42e547b252865469482a714ea18fa1b6","src/game/perfect.mjs":"f1682c84f0ff9c1aadb8b848a79dd47e5f7afd6425f3599647d5b0873eb5fbe8","src/game/physical.mjs":"2cc08c99a2b26b789cd9135a54944cc292b80c075f00273ea8a49c9227250c96","src/game/placement.mjs":"06d1a135df43b597652f905f309a9855dadfa36841488a784532a97f1bf7bb6d","src/game/play-miss.mjs":"23b89a9ac4063ffa5bb43eb3970e61bb1d015538c28d4d4bf1e9fa648282078e","src/game/practice-book.mjs":"a2188a756cd31994ebf4567ace4aa4b5bc3f67ea6bbfcf03de27b9c1193452dc","src/game/pressure-lines.mjs":"12ffc5d801b3ea0f7899d3562fdf10fd5d1f96aa3e37def7570bce736a08b43f","src/game/pressure.mjs":"cae1d44754f8232ad062bff9f7cbd93ef3b234b5af275df39168c94ee1fdfdd2","src/game/programme.mjs":"808ec6fac3b46d1ff19fa97929cff199c0669a1a1b7b876617f724875d8b6a88","src/game/race.mjs":"e9c055f3d004a38804c9a6887138d1d291fb71519f64bbb4f6bdd32cd633b87e","src/game/range.mjs":"5ec8082ff0c7d563169757355b1372c8ac8da7ceab6d0413728259bfe42e892c","src/game/review.mjs":"f1fb03fc8ca3ff0aa1cf7909ca24cd7afd090af235e91f2f7c597cd56ba5c205","src/game/rim-lessons.mjs":"593b3342a9d79db3c7d9edae744abf5e35e0ce063f12d88ee31a30214cac8d97","src/game/rim-rounds.mjs":"1427557a1a477bd43c85d38d21979f99aab2b5dbd410d70e04ea31aabb2a22b4","src/game/rival-kit.mjs":"30acaa97ce04d384d56d3065cacc3d7a0b68249a15be9d283043cfe6eef40b61","src/game/rivalry.mjs":"ed6426fada1f5ccf8615042e693aa9fe2f4bc7484734d66a1bb6db870b53e85d","src/game/route-book.mjs":"11b9400772bd9caac25abbf34b57a7e2e4c59af85bbdea77471a64c1c81faf3d","src/game/route-guide.mjs":"e2773dd7d198562aee331540b09a19eb9546659588c49c46e17fe7f2dfc1ff6b","src/game/routine.mjs":"2a08b007ab1622cc94827c2404614d0bc88cb983ce9718d6fd0e38676af46672","src/game/same-double.mjs":"396b97a2f6baa3a3f14b7ba66d74eee2c157670222c8a51325e6bd88bcb42f7c","src/game/scorecard.mjs":"9c50ca709b291d76df2f00ae59d79fb8e413219f35c55a2dba915bf869546ebe","src/game/scouts.mjs":"51d7d0384d8a8c17c86e2a5056bb398b9204f0305e0a694f6ccf68a387469d61","src/game/season.mjs":"4ce565b7ff61e3ac5a7d7700075b34ff1b727f745b0fa65d9ddee36dab0d8107","src/game/splits.mjs":"1b6c93cbf6e0c0ed5800a4e4e1dd1548b2ac54b258699119cbd2d160286ba235","src/game/tactics.mjs":"5bf70f8b768ea393240e15b331dbd496a5bbb96d29e1669ed564a42fb005a2f8","src/game/tempo.mjs":"427725a3a238100552fec6d34f45f36fde79b6dcf55191d0c3bf92cbbf29cd73","src/game/throw-coach.mjs":"c610df5bc16a1ac663f67b6babe632845454a31c68ecc5390b945ae402d1e579","src/game/throw-cycle.mjs":"23f5f75a247e4e1c319a30c9e428b0dd68a51044863eb62cc11aac57bb63b3fe","src/game/transfer.mjs":"74b8ec0d2cf83ba9f1a4654cc38d2d11a9e449d5236f245e516cce9618431d60","src/game/treble-bridges.mjs":"d7226453b44f5e51758687e095b5c3ac5e9dc0f302658d3b65f2233a3f234a6d","src/game/treble-table.mjs":"7ce80a17dcaa302c7d57831ef3e9913b449150c6561b3c79655201ca6105583f","src/game/trophies.mjs":"ddae34517ffd1246323a0202d867d5da35bbda1e25e3edbaa8ad94b195e5e4ad","src/game/visit-pace.mjs":"c0064851bd00b28fe4343e28aee783f78b93b852179cde7becf1c62a7a5da88f","src/game/visitors.mjs":"6da833f7ef449f1b0747455451947c260f4d0b02402f8b470baa3a1bda7e0442","src/game/wire-call.mjs":"1ec29761bb13a9ee430b335911b85dc151a9ccc0256d51bdd8461c76441cf2c6","src/main.mjs":"6178f66f2871b104bb402f059120b1abc081186d413f47d2ae65bcba3fd3a50f","src/pro-routes.mjs":"8eae5705c41ceaa0d674690b853c5234ef857e7ebceb6d4a650a0aff7726e988","src/render/anatomy.mjs":"ceac3c87821cea177b73b7ccb663e46889d7e10f16695e5c18a67eb2141e1206","src/render/atmosphere.mjs":"e48a0684ecca119fb84209c8b18fea47eaf706c68aaffb78b0689e3c818a84af","src/render/backroom.mjs":"4a986c9b4cca7ba9167639104cb0db1d38fd6931bd1e5a63127d5a8c847a21b2","src/render/baize.mjs":"f3325db7f3e692c6215dbecc9748c9d7d7c84a25c77c40b9d2157ce9f2433d15","src/render/board-kit.mjs":"0b07b90a836f5337b87aae1286355e3d71b0950ddb8f9d18ec52ca99eb8737af","src/render/body-block.mjs":"c2fb0790b828e16c1f118423521a7e6d412372472b845c25365e228d5ba43d29","src/render/booth-action.mjs":"023a7359a45c6a966f487d692a0cb58943f332a26ad088e20cb41e23e2b744e3","src/render/booth-cast.mjs":"e1b58373230810c5f865e8d435f607aaa7e6b985233aaadeba3dde5235b0f9e7","src/render/booth-fits.mjs":"3765bb22b29124e7123c4ccbae98d70faf190d6aa42649b9f01d4cfec17876bb","src/render/booth-groom.mjs":"5eb5472f186571ec9cd44175af44c6ef3d5d3274192870f3bedbfd21ed1ebe9b","src/render/booth-set.mjs":"29de36c9465fcefcf5be6d5ced726f9fd8d160e20e080bfd568913c69153acb7","src/render/booth.mjs":"103634a8be5e3ffcfd93d76b032d9b16b07d193223ee62f80ac77c2f10242ae7","src/render/changeover.mjs":"aa4a92fa8e2dc02cb8389faf2fecf07ea6916cd132666584f056a70973ae6311","src/render/collect.mjs":"56ef3fba06cc1fcb65433a7c4eccd7bf54c842fb1c8a3fe4b765f4d3620baea5","src/render/dart-rig.mjs":"646f637bbd5f723959ca56740a7f7af43efb328029c44b716005ddf27c677d99","src/render/decider.mjs":"389a891a8ff605476c68ae54a0ad456f4f0b4736b88db60ea292b4f5535fe137","src/render/digits.mjs":"0c0af1a9071807ed2060c966570af276e74e05063c56cfcb27bd84ec63d0605c","src/render/drape.mjs":"e04983204088635ef622a6babe4b4dd795cfbeca4f3d3eec855380fd29db32eb","src/render/entrances.mjs":"6a03850211b037b3fda0be52d4152d0c43a3721cc19dccafb778ac288a060188","src/render/face.mjs":"e8a933434cd197ec149c7988e60dc87da553f095b525e99379cd15764f7679c6","src/render/fit.mjs":"ed2876f6227d0af33189399eab54b6aa39608c384f38dca244c48ae2a30f95c9","src/render/flight.mjs":"07f4bf88c8128bd9da9f8cd938bebdaf44c0782e4393cac75abb74b435b9a0eb","src/render/form.mjs":"ca52d0dde0d92ae078ccec21965efd31d1e6b9db481dcdac3304bf423586818c","src/render/geometry.mjs":"c7a8094a1440959a2ddf5a8bf6f03982df3cdd45c22acbd7c4d4ce749cdad540","src/render/grip.mjs":"7e6af4120d1beb7859c82cda007a6c11732c786699a2e68752fc47e86936722f","src/render/groom.mjs":"f89c2d0f0fe6c41cd1370d2caf582d566d12efadc81345d129d9a41c60f81e8f","src/render/hand.mjs":"b87a5a93c60f96b347eee95d4512a7f76086a23555e950e6e90a0219b0eac44b","src/render/hold-view.mjs":"8f82823137a6143ea376662c716fa797e84bd8463ebd6ce389b81dd8dd3521dc","src/render/home-ring.mjs":"498e73bf1c230e76cf3db2a2a6a15c566ae4e899d31cad989d5e3e19bb6e1374","src/render/home-wall.mjs":"995c5070aa16e3c9a125d7444f69c90a75a4d069e6c5986461b06829c0e2e807","src/render/impact.mjs":"db445a1ef75c60808041a3eaf5c85b8ce40ec63e4136d185408866718aa402b9","src/render/jersey.mjs":"add70e8e8b6038722ae4dab7a072c9db95f6939e9f954e95b66e3309ea9c6243","src/render/keepsakes.mjs":"e63bf6bbbc0712e211639d06247e7743a589479949966e367016e49d7b05321a","src/render/kit-light.mjs":"5c88bac9cda76e8a31248f7ed6a18b88c0354b4b42a0d6ee4d5cdf334ffffe8a","src/render/kit.mjs":"6bcdf838adcf8ce9df724b505039f4c04019871c0b742faea3ec16fc0888ecc3","src/render/landing-lens.mjs":"fe5d1776b8597c4bbe0a996034fba5d977922bb83abbf4d37a3e298a38f4f71d","src/render/lane-flight.mjs":"d01af5583fccc72a1d0b4fcb3398dbbcba3fd65a0fbe7e196d9f653f0522cdda","src/render/lie-camera.mjs":"5fa37eeaf0ec739ddee110f18aa0cee655106b4bf55429fea15d14c2a27bc0e7","src/render/lighting.mjs":"f95d3ccd7026db17397cfee0289bf50f576ebebc0b383e4a95835b79fe8887ea","src/render/limbs.mjs":"15739393062b35736007d2feb061d41e9011e1b7e9fca0975ae75e9d0e93f9bd","src/render/marker.mjs":"d5c5e85cf3f0ec77fac6909682de2b5880e7759ad11efd92b3276eb2a1554bff","src/render/mini-studio.mjs":"a26827314d25f9741c4788eb47d67d58adedc00a2af06ca2c0529fa292011037","src/render/mounts.mjs":"d657a309d0e22e03e440a0630d6b6830ef77ba0976d66b8e5e7019bbfe43ebb1","src/render/number-ring.mjs":"61b1d4f6a22d6b38b521827c72a89883dcdc9241f2ad56f9bdf84660dc8135b8","src/render/paint.mjs":"a720a409c2766de448193090aaf605e378b0229b3962eda7f5921f6ac75b7964","src/render/pavilion.mjs":"963cf79cb3ffa168f08dd85c0f7b7a1c3f8c35abf22bea94ae6240b22c35a79d","src/render/persona.mjs":"3965fe7c84139b9dca097e28fa210af73467e1bb4abba06183395a2f4ce6a9e0","src/render/pinch.mjs":"aeafe675514fa7931efb3ff4dd51c356d9767ebf923d0c0e6725d58c7ffcc840","src/render/players.mjs":"519835c49996e0967154edf8dd244859a160c10ebef4216f14064cc7a3072b92","src/render/posture.mjs":"b06c1ca8e1c4cf275af2685a178383940113bee5dad190bad3e04f9393891314","src/render/props.mjs":"b309727fa11092cf4497b0562bcc0a7a908edd8b0599367a5a19742633568330","src/render/quality.mjs":"9c913d3f9e8202f03157eace5de15704ee435831a432bb81a9d3292bc07bf3bb","src/render/reactions.mjs":"a5c7dc41612b8aa7cc38bca796b4ab764cd0f2e6728309802a1f769b4bc1785f","src/render/respect.mjs":"0b40dd3e8dd2ed36f1f5ae20e438d6ff92322eb6c8973dd18ad9405a9109e59c","src/render/result-lens.mjs":"5d2e584efa02da88ade8e2b6babccb21cfa6e6b09145831bc81afd08cd81b489","src/render/riff-hair.mjs":"ebaf132849cf3eb4167aeb2e2b39efdcce37cebc94c21f6c59b12f3ae4441f11","src/render/rival-dart.mjs":"f08de4c0ca6a4d281b7d0e1fa7a0228ec68abb5362dceb3a5be5320a30b9d766","src/render/runway.mjs":"cd8fad218c6a457815b5f2dbcbd55bbd05149d87a1ba9362c44eed4709b9e2b2","src/render/scans.mjs":"7b73689420241a50a617158c95447da2ef11a2a416558da523911da72850a046","src/render/showcase.mjs":"0a085ecf8cc1b79c6909f63471d6f9d582dc79822e636642fedd91ef75cee2e1","src/render/souvenirs.mjs":"f7ddde37fe378b876bec1fd5a8d39e5bdba4cbe320ae03c9db928e5af24665e3","src/render/stroke.mjs":"114b03a350ea35d3003b8b2d88f415bb6ae2302b299385f5875d4da6a1c88c56","src/render/suspension.mjs":"908c0e2890edaafabd0a2c082043b36c9d17fcd2874608c5064cd74891eaa31e","src/render/tailor.mjs":"535346cc64922550434d7b8e0f9a11c0d6142abe1db408164311437ba95823af","src/render/terrace.mjs":"f2bf9a864c141e12da5b7a3142af960cbabe421aa5126aa1d2cd2da8135b35b3","src/render/textiles.mjs":"6441b183d6e18ca10baac6f1e9be70ae2b274cd16660c5804ce41c67c3af1c60","src/render/textures.mjs":"0f6e380cb51a7e6b74a7fd2f19a91c15b80e7209e70b1a743edaa78c0da613b9","src/render/trousers.mjs":"b3bc6184b746b443f40b3b7799c8e9bec0d839404f8326429a7c25a164fde1d5","src/render/walk-on.mjs":"33b8c51baba4e3876b9bbed7c3ddb18b31db899cdf7996942a1c45ffd97f75cb","src/ui/academy-entry.mjs":"a78a58976f49c54b7e2d2097f4b9674151ea523bbca3b04503d41ccd2ee7fdfa","src/ui/academy.mjs":"765aae88d6414556a4d4675fd39b362b508c0b715658840ff0f630a3f595ce71","src/ui/banter.mjs":"c471811ebbdebe8ed546d52064265f4ca0e0da830dcdde62e944f5ebbe60b9c0","src/ui/board-card.mjs":"4e764c75ea7bf02434050f2271c2dbaa9e80156d5a3361ca3db2025dd473cef3","src/ui/bulletin.mjs":"ec982daccd603899ce4392cd79640b955fc518fa2b3e3de697ab1012459f6ac1","src/ui/cabinet.mjs":"9da6650708f3af265c3dd637151fc1c550d8074862bd5cfe51793309047132b8","src/ui/call-film.mjs":"f7f4cc01c0f30274ed6a02423a8f6ad8639e3947215acfc55b721188107a7bf8","src/ui/campaign.mjs":"642287e1a2c8993f99519e332eee550b98ef103ca90a875b6501d59d7ddebc95","src/ui/cast.mjs":"853711a1cf2a5f0fa605cf803e2af3c34181664bf3a59599bd6c5998f051e68c","src/ui/chalk-duel.mjs":"c2667a23718ddf99d484cf5a1f984d4937e60c4346d5e4556458d19b71fd4d87","src/ui/chalker.mjs":"fcf5177eea918b7a1a0e3190bd7c14d9a7839d55f9be08e5edf19c4104ba78f7","src/ui/chalkpad.mjs":"00c088ea8321c33ddbeb90bd06940a8451e38eae246ae894b8a723b315367e14","src/ui/chase-phone.mjs":"405ef5c7d3b69f1cfa310e8192dde8d97af42e403206a899b5b6dbbb1af305e9","src/ui/club.mjs":"7ba5c4bfd78f511f1e80e952fcd5b10edbe48202f1bd7218474e3c5a0b52cd5b","src/ui/coach-board.mjs":"c775748da23c14bfe059bbf742223d8b72974272902d340e4dd6e6e2c4f7506f","src/ui/coach-room.mjs":"59d5c1a894ea0c77d3f75ced2edaa90162157a136b46be03f1eea657417c0f10","src/ui/collection.mjs":"81ed4f02ca3caa1df0cdb7c6b0799aea08b6bdc42e7c269032c5101682b33a83","src/ui/commentary.mjs":"62c0d8b3b0d0f1a39f57e956bc7e77452d40e81f333a85e68e5c5748da6add45","src/ui/cover-view.mjs":"c8c5db5cbd81c50e54b5d4c33fc4b495ee9da5a2267d706ed16a644f721972ed","src/ui/daily.mjs":"dca6d6e789b6c352be8bc1953f8630142df7ac9963dc9d24e4dc3dd00d93fcd3","src/ui/diary.mjs":"d0e374cc6dc875188389d1f3966ff18ce5353aff9c29084fef95961d8e6b1684","src/ui/drill-desk.mjs":"d940df405db71f4c53365d999caa83069399d1450a12e2ee77faecc305f7403d","src/ui/drill-phone.mjs":"df6c1f24fac7b30448a4717e89248e41b9aacfdbcfc189d67e5abbba13350cef","src/ui/events.mjs":"5d6f5639c0c4de6f1cd1dd663966c5357cadc363e8aec4d553a4973f906d64ad","src/ui/festival.mjs":"9615be0ac70f162aaf5df8db243183ad5d84cae3f1bf95cc132e9e0510364f42","src/ui/film-example.mjs":"74001cacaa110c205e3c20cdaa5dfc10645ea5ed4090ad72935992c64972edf3","src/ui/film-marks.mjs":"c476fc812780c873d817020d0fc8a0a2922e607063dff7fd3079cac05db88a80","src/ui/film-room.mjs":"468c7eda7bb2c6e59c908b36a65fdc104a895ee704f2cc2d8d9bc1f5ea0f340b","src/ui/film-study.mjs":"306c475bc5d9000d73a63b6641f5f3a5aa24dc8fe1e1e782629b04610bc9c83b","src/ui/film.mjs":"a773f2ef46d6b8227e2cfdfe2fb124258f5c35a2cfc85360164b3661e1aa2c4b","src/ui/finish-class.mjs":"a139466275e47cb5e3c1bf560d8d3d78f3d1a82fd92bf6582af849a1ff117e9f","src/ui/first-visit.mjs":"0fce3e474b54e7ad8ce0e866e769c385a8c122f3c17b02be135d930e7f8ec428","src/ui/five-board.mjs":"e7bdd9698c10bc0ccb2acfe2e1a839bd0d686d2961d1d4e7f788058a0dc1786c","src/ui/footing.mjs":"38cdba5c4787cb67253b989da4ca9c599b1dbfeab0fbf56cf975107312579ad3","src/ui/form-book.mjs":"fad9cccca2661e55666facc01695fe15634df94fa75b8bebba20f4e56c964fe7","src/ui/foyer.mjs":"bc73d58f1a8a15194d4385a8d646f70b314a87c2a308e5cfcbd4dfc8e4af3d28","src/ui/gamepad.mjs":"8be9e92273b1531379e5eae682c7e2200bb28c479c4795cf034f8da5c4aff169","src/ui/gear.mjs":"a01f6f21453cecefdbb26183a6bf500139e629790e328046a14a4f391bad109b","src/ui/golden44.mjs":"0fa09d2a29a37211d5c9fe30c5e69325da177718b456b739249e2e54cbdb32b4","src/ui/group.mjs":"db56322a90e3c9adba8732f13cb2998e99dae0939f96b62fcb1c4c5180b73af3","src/ui/hold.mjs":"c118a24ae5307dee4107d217de8f6c949df864662fe66a1fe227e3f28508f6a6","src/ui/home-board.mjs":"9d17e20d830a5dae0b4213dc652490142153988956e515e0027b4b440f061d2a","src/ui/home-spot.mjs":"a02d543bea4fd6ccd938ff51d85bfb6d702b0f696db8b29725238af9f420aded","src/ui/input-desk.mjs":"0b071000b46fa8d1e809bf78a1a2f232e9c34eed20bcf692dbdd3bdda7b69e17","src/ui/interval.mjs":"46555638efed4d6a36d53b4c081ad8e1712e4c90bdc151b1134da70a3e972463","src/ui/lesson-guide.mjs":"1619d8d187db7244908a5bf64945c6c6c523c5cff38c5c3b8bdaafd62936bc6d","src/ui/lie.mjs":"612f7fba365584a19199f8edb8b8a09c464b6141cae6f0caa2ed942a4e67f3f9","src/ui/locker.mjs":"b84d1d26522e3c0fcc602fe83697ebd52daa058245acfd42bae2fd4ec99e808a","src/ui/matchroom.mjs":"8feb489680cb1f7e407cdda052f99378c84f017215d2265aba6177c641fc3ada","src/ui/optic.mjs":"4553a7f6ddde4555d7afc3c86f57d8f23e1a8536c05d989308726977e34b20fc","src/ui/pad-nav.mjs":"addfb217f6219879e918a157bd71eb85db86b256bb0d440971ea1ba468105a3d","src/ui/pause.mjs":"1a58c4c0a36bbb049ef00a3bb261c86769eb504a522f5d9e03fc723751b1361e","src/ui/perfect.mjs":"663929338d8183308f8a910e72a76c7fc69bebc67edb07adc1ff22cb25385bdc","src/ui/play-miss.mjs":"bc5285a942e9d259303c3ff2e6180e07f82bae33237e74e0ef8ec312cb577936","src/ui/portraits.mjs":"b9290a8e3a805094f331be51b72092a5a5ceba9818a2b017136436f6e8ac3134","src/ui/practice-phone.mjs":"f475d15245ee14333691819f42b5a432e4b778b6e1d723f8b87e121bc9d58ede","src/ui/pub-modes.mjs":"24564f7a9aa0478e1327d2bda5aa6dc668f78cce44f1d8920d94aa08def3b06f","src/ui/range.mjs":"51a8863ac0ad41bc53aa8971758d798aef9a71ecffd9713691b5229f2358cba0","src/ui/real-oche.mjs":"f665f79255e4baf3bc8ae1f09aabeb10057cdaee43a93ac98f1668430bd42348","src/ui/rehearsal.mjs":"ce420e27209fc1571ecbd6a3792b97a4d50dae738aa9d635b826b746445ac312","src/ui/review.mjs":"d52437d722e5d8cf9c6888eb6ca0896f4b1dac9bc4ea7f1dc334bb0b7ddbcd6c","src/ui/roster.mjs":"4f3d61c14a1dc6ad0d0068bbedd0944b8e3b3756fb5a639e7a2ee618ffbceaec","src/ui/scorecard.mjs":"604ba85bccf6b0f556646c604d30ceafa2ba6f63039f023b7d2e71c5a1177753","src/ui/scorer.mjs":"2fe282f7e8a7f9c74a08522d7d2cbd8b15d6e2a99497026c038ab15304baa394","src/ui/season.mjs":"df6ca0d4feb4930bcfd2d5b24e0a1c3fd44bca8aaf5884e74e20b90975346b76","src/ui/sight.mjs":"bc981fd99ddd3cf868b09e4b40c7ee6297ba7baf2cddc3b3a96ba111f46a6220","src/ui/speaker.mjs":"b04a730a68510529696cfa56656593be71f1ba3d6a6e0b1eab92757103340431","src/ui/stage.mjs":"bea4ee5584e0e9171fa8bcdb1416cb63889841e5f5dc34fe37e78ae699d23698","src/ui/stance.mjs":"c604f8893593a678a672d3177ba3acd2caecb01a309a7b8dd30974a45e811826","src/ui/throw-film.mjs":"5f87e847c410e4efae23a9660c12e2d94429786861d4efc116d3f133bc361d33","src/ui/transfer.mjs":"1d61a29bfceef0db8d744da4863245ad2190cf361c909e2cdbe3b0fbd94c300e","src/ui/treble-table.mjs":"b11913686eba481e9a833cad39aa8297a5b3c1cc0e9d4a28e5f9339646f00bed","src/ui/trev-portrait.mjs":"863db5d7e32ae5aa062274a2d28374ae9f28f4c1d7f0e8e6366fd2d4284144e4","src/ui/trophies.mjs":"8181735188de1628da0e316fd1f9aec1aae2768222563fffaa09cb7896cde03b","src/ui/twenty.mjs":"babcb4b4595eb4e1be01279c812e414f8144f1b44ff698232bd3fb10f1745499","src/ui/venues.mjs":"7351a43b885f0901ff363e7e5b3c20836af4697d8180bc95f467b13027c0dd4e","src/ui/view-tip.mjs":"cbed9e9d83911e7ed119e583aaf1820bf107846973b5cc96c904c56c9f040bc6","src/ui/visit-lens.mjs":"91b3c471de9ea6f459a20dee5311c03f49243358637726cb342b3d6e592ebb68","src/ui/visit.mjs":"edadfd980828a94e1d453d76671f2f48f39f103bf8a25114e9aebdaec023b5e3","src/ui/wire-call.mjs":"0252e667ac554d1b0b30a7eb4f3a7262c5659928df311d3105b092c7d49c0a19","vendor/three/three.module.min.mjs":"3e690ac7d180b0aadf0891bea39eec643e29e2d3e75c99b18689518665f69ba6"};
const CORE_PRECACHE_URLS = [
  './index.html',
  './oche_light.html',
  `./vendor/three/three.module.min.mjs?${CACHE_TAG}`,
  './manifest.webmanifest',
  `./assets/oche.css?${CACHE_TAG}`,
  `./assets/matchroom.css?${CACHE_TAG}`,
  `./src/game/orders.mjs?${CACHE_TAG}`,
  `./src/ui/matchroom.mjs?${CACHE_TAG}`,
  `./assets/nights.css?${CACHE_TAG}`,
  `./assets/matchroom/booth/pair.webp?${CACHE_TAG}`,
  `./assets/matchroom/booth/gallery.webp?${CACHE_TAG}`,
  `./assets/commentary.css?${CACHE_TAG}`,
  ...['ui/commentary','audio/broadcast','render/booth','render/booth-cast','render/booth-action','render/booth-fits','render/booth-groom','render/booth-set','game/calls','game/commentary','game/programme','game/draws','game/race','game/campaign','ui/campaign','ui/diary','ui/bulletin','game/throw-cycle','game/gestures','game/routine','game/footwork','ui/footing','render/board-kit','game/film','game/perfect','game/same-double','game/comeback','ui/film','ui/perfect','ui/call-film','ui/speaker','ui/visit','ui/film-study','game/circuit','game/visitors','game/tactics','game/scouts','ui/roster','ui/events','game/lingo','ui/banter','game/trophies','ui/trophies','game/season','game/scorecard','ui/scorecard','ui/season','game/festival','ui/festival'].map(k=>`./src/${k}.mjs?${CACHE_TAG}`),
  `./assets/cabinet.css?${CACHE_TAG}`,
  `./assets/season.css?${CACHE_TAG}`,
  `./src/game/field.mjs?${CACHE_TAG}`,
  `./assets/calendar.css?${CACHE_TAG}`,
  `./assets/players.css?${CACHE_TAG}`,
  `./src/ui/portraits.mjs?${CACHE_TAG}`,
  `./assets/scouting.css?${CACHE_TAG}`,
  `./src/game/rivalry.mjs?${CACHE_TAG}`,
  `./src/game/pressure.mjs?${CACHE_TAG}`,
  `./src/game/pressure-lines.mjs?${CACHE_TAG}`,
  `./assets/walk.css?${CACHE_TAG}`,
  `./assets/range.css?${CACHE_TAG}`,
  `./assets/home-board.css?${CACHE_TAG}`,
  `./assets/drill-phone.css?${CACHE_TAG}`,
  `./assets/checks.css?${CACHE_TAG}`,
  `./src/game/physical.mjs?${CACHE_TAG}`,
  `./src/game/transfer.mjs?${CACHE_TAG}`,
  `./src/ui/transfer.mjs?${CACHE_TAG}`,
  `./src/game/houses.mjs?${CACHE_TAG}`,
  `./src/game/range.mjs?${CACHE_TAG}`,
  `./src/game/tempo.mjs?${CACHE_TAG}`,
  `./src/game/nearest.mjs?${CACHE_TAG}`,
  `./src/game/chase.mjs?${CACHE_TAG}`,
  `./src/game/throw-coach.mjs?${CACHE_TAG}`,
  `./src/game/coach-tape.mjs?${CACHE_TAG}`,
  `./src/game/board-routines.mjs?${CACHE_TAG}`,
  `./src/game/board-tracker.mjs?${CACHE_TAG}`,
  `./src/game/closing-beds.mjs?${CACHE_TAG}`,
  `./src/game/board-handoff.mjs?${CACHE_TAG}`,
  `./src/game/board-five.mjs?${CACHE_TAG}`,
  `./src/game/five-note.mjs?${CACHE_TAG}`,
  `./src/game/match-routine.mjs?${CACHE_TAG}`,
  `./src/game/board-advice.mjs?${CACHE_TAG}`,
  `./src/game/film-geometry.mjs?${CACHE_TAG}`,
  `./src/game/coach-routines.mjs?${CACHE_TAG}`,
  `./src/ui/chase-phone.mjs?${CACHE_TAG}`,
  `./src/ui/coach-room.mjs?${CACHE_TAG}`,
  `./src/ui/film-room.mjs?${CACHE_TAG}`,
  `./src/ui/film-example.mjs?${CACHE_TAG}`,
  './assets/coaching/three-throws.mp4',
  `./src/ui/throw-film.mjs?${CACHE_TAG}`,
  `./src/ui/film-marks.mjs?${CACHE_TAG}`,
  `./src/ui/board-card.mjs?${CACHE_TAG}`,
  `./src/ui/five-board.mjs?${CACHE_TAG}`,
  `./src/ui/coach-board.mjs?${CACHE_TAG}`,
  `./src/ui/range.mjs?${CACHE_TAG}`,
  `./src/game/home-save.mjs?${CACHE_TAG}`,
  `./src/game/drill-book.mjs?${CACHE_TAG}`,
  `./src/game/drill-checkout.mjs?${CACHE_TAG}`,
  `./src/game/drill-clock.mjs?${CACHE_TAG}`,
  `./src/game/drill-courses.mjs?${CACHE_TAG}`,
  `./src/game/drill-doubles.mjs?${CACHE_TAG}`,
  `./src/game/drill-events.mjs?${CACHE_TAG}`,
  `./src/game/drill-finish.mjs?${CACHE_TAG}`,
  `./src/game/drill-grid.mjs?${CACHE_TAG}`,
  `./src/game/drill-library.mjs?${CACHE_TAG}`,
  `./src/game/drill-metrics.mjs?${CACHE_TAG}`,
  `./src/game/drill-partner.mjs?${CACHE_TAG}`,
  `./src/game/drill-routes.mjs?${CACHE_TAG}`,
  `./src/game/drill-save.mjs?${CACHE_TAG}`,
  `./src/game/drill-scoring.mjs?${CACHE_TAG}`,
  `./src/game/drill-session.mjs?${CACHE_TAG}`,
  `./src/game/free-throw.mjs?${CACHE_TAG}`,
  `./src/game/home-bot.mjs?${CACHE_TAG}`,
  `./src/game/home-mark.mjs?${CACHE_TAG}`,
  `./src/game/black-white.mjs?${CACHE_TAG}`,
  `./src/ui/home-board.mjs?${CACHE_TAG}`,
  `./src/ui/practice-phone.mjs?${CACHE_TAG}`,
  `./src/ui/drill-desk.mjs?${CACHE_TAG}`,
  `./src/ui/drill-phone.mjs?${CACHE_TAG}`,
  `./src/render/home-ring.mjs?${CACHE_TAG}`,
  `./src/render/home-wall.mjs?${CACHE_TAG}`,
  `./src/ui/group.mjs?${CACHE_TAG}`,
  ...['film-nine','film-wire','film-comeback','boards','palace','masters','blackpool','copper','coast','europe','tokyo','vegas','case','gallery','grandstand','ballroom','skytower','social','marquee','pavilion','entrance','podium','trophy','medals','honours','tour'].map(k=>`./assets/matchroom/${k}.webp`),
  `./assets/players/lineup-01.webp?${CACHE_TAG}`,
  `./assets/players/lineup-02.webp?${CACHE_TAG}`,
  `./assets/players/lineup-03.webp?${CACHE_TAG}`,
  `./assets/players/lineup-04.webp?${CACHE_TAG}`,
  `./assets/players/lineup-05.webp?${CACHE_TAG}`,
  `./assets/players/lineup-06.webp?${CACHE_TAG}`,
  `./assets/players/lineup-07.webp?${CACHE_TAG}`,
  `./assets/players/lineup-08.webp?${CACHE_TAG}`,
  `./assets/players/lineup-09.webp?${CACHE_TAG}`,
  `./assets/players/lineup-10.webp?${CACHE_TAG}`,
  `./assets/players/lineup-11.webp?${CACHE_TAG}`,
  `./assets/players/dot.webp?${CACHE_TAG}`,
  './assets/matchroom/club.webp',
  './assets/matchroom/home.webp',
  './assets/matchroom/showtime.webp',
  `./assets/tour.css?${CACHE_TAG}`,
  `./src/game/delivery.mjs?${CACHE_TAG}`,
  `./src/game/route-guide.mjs?${CACHE_TAG}`,
  `./src/game/form-book.mjs?${CACHE_TAG}`,
  `./src/ui/form-book.mjs?${CACHE_TAG}`,
  `./assets/analysis.css?${CACHE_TAG}`,
  `./src/render/riff-hair.mjs?${CACHE_TAG}`,
  `./src/game/lie.mjs?${CACHE_TAG}`,
  `./src/game/markers.mjs?${CACHE_TAG}`,
  `./src/render/lie-camera.mjs?${CACHE_TAG}`,
  `./src/ui/lie.mjs?${CACHE_TAG}`,
  `./assets/lie.css?${CACHE_TAG}`,
  `./src/game/visit-pace.mjs?${CACHE_TAG}`,
  `./src/game/entry.mjs?${CACHE_TAG}`,
  `./assets/pad.css?${CACHE_TAG}`,
  `./src/game/pad-input.mjs?${CACHE_TAG}`,
  `./src/ui/gamepad.mjs?${CACHE_TAG}`,
  `./src/ui/pad-nav.mjs?${CACHE_TAG}`,
  `./src/ui/input-desk.mjs?${CACHE_TAG}`,
  `./src/ui/view-tip.mjs?${CACHE_TAG}`,
  `./assets/home-spot.css?${CACHE_TAG}`,
  `./src/ui/home-spot.mjs?${CACHE_TAG}`,
  `./assets/first-visit.css?${CACHE_TAG}`,
  `./src/game/first-visit.mjs?${CACHE_TAG}`,
  `./src/ui/first-visit.mjs?${CACHE_TAG}`,
  `./src/ui/stance.mjs?${CACHE_TAG}`,
  `./assets/stance.css?${CACHE_TAG}`,
  `./assets/hold.css?${CACHE_TAG}`,
  `./assets/coach.css?${CACHE_TAG}`,
  `./assets/film-room.css?${CACHE_TAG}`,
  `./src/game/hold.mjs?${CACHE_TAG}`,
  `./src/ui/hold.mjs?${CACHE_TAG}`,
  `./src/render/hold-view.mjs?${CACHE_TAG}`,
  `./assets/gear.css?${CACHE_TAG}`,
  `./src/render/kit-light.mjs?${CACHE_TAG}`,
  `./src/ui/gear.mjs?${CACHE_TAG}`,
  `./assets/route-book.css?${CACHE_TAG}`,
  `./assets/finish-class.css?${CACHE_TAG}`,
  `./src/ui/finish-class.mjs?${CACHE_TAG}`,
  `./src/game/rim-lessons.mjs?${CACHE_TAG}`,
  `./src/game/treble-bridges.mjs?${CACHE_TAG}`,
  `./src/game/finish-progress.mjs?${CACHE_TAG}`,
  `./src/game/rim-rounds.mjs?${CACHE_TAG}`,
  `./src/game/finish-course.mjs?${CACHE_TAG}`,
  `./src/ui/visit-lens.mjs?${CACHE_TAG}`,
  `./src/render/mini-studio.mjs?${CACHE_TAG}`,
  `./src/game/rival-kit.mjs?${CACHE_TAG}`,
  `./src/render/rival-dart.mjs?${CACHE_TAG}`,
  `./src/game/route-book.mjs?${CACHE_TAG}`,
  `./src/game/last-dart.mjs?${CACHE_TAG}`,
  `./src/game/practice-book.mjs?${CACHE_TAG}`,
  `./src/ui/treble-table.mjs?${CACHE_TAG}`,
  `./src/game/treble-table.mjs?${CACHE_TAG}`,
  `./assets/treble-table.css?${CACHE_TAG}`,
  `./src/ui/cover-view.mjs?${CACHE_TAG}`,
  ...['wire-call','play-miss','chalk-duel'].flatMap(id=>[
    `./src/game/${id}.mjs?${CACHE_TAG}`,
    `./src/ui/${id}.mjs?${CACHE_TAG}`,
    `./assets/${id}.css?${CACHE_TAG}`
  ]),
  `./assets/twenty.css?${CACHE_TAG}`,
  `./src/ui/twenty.mjs?${CACHE_TAG}`,
  `./src/game/placement.mjs?${CACHE_TAG}`,
  `./src/game/splits.mjs?${CACHE_TAG}`,
  `./src/game/review.mjs?${CACHE_TAG}`,
  `./src/ui/review.mjs?${CACHE_TAG}`,
  ...['game/academy','game/actions','ui/academy','ui/stage','ui/sight','game/lessons','ui/lesson-guide','ui/rehearsal','render/players','render/lane-flight','render/pavilion','render/marker','render/decider','render/changeover','render/collect','render/respect','render/baize','render/fit','render/body-block','render/drape','render/tailor','render/textiles','render/trousers','render/posture','render/walk-on','render/runway','render/anatomy','render/digits','render/form','render/face','render/scans','render/paint','render/persona','render/groom','render/limbs','render/hand','render/grip','render/pinch','render/flight','render/stroke','render/jersey','render/keepsakes','render/suspension','render/atmosphere','render/terrace','render/backroom','render/kit','render/mounts','render/props','render/souvenirs','render/entrances','render/reactions'].map(k=>`./src/${k}.mjs?${CACHE_TAG}`),
  `./src/render/result-lens.mjs?${CACHE_TAG}`,
  `./src/render/landing-lens.mjs?${CACHE_TAG}`,
  `./src/ui/optic.mjs?${CACHE_TAG}`,
  `./src/ui/cabinet.mjs?${CACHE_TAG}`,
  `./src/game/exhibition.mjs?${CACHE_TAG}`,
  ...['sal','silk','dot','flash','kit','ice','gauge','chip','rory','len','mo','nell','marge','pip','brock','ida','reg','vera','basil','ezra','dino','nora','eli','pearl','rhea','frank','gus','ada','raf','pat','stan','ivy','vito','flo','tess','alf','joy','lex','remy','zap','sid','riff'].map(k=>`./assets/exhibition/${k}.webp?${CACHE_TAG}`),
  `./assets/matchroom/sunday.webp?${CACHE_TAG}`,
  `./assets/matchroom/league.webp?${CACHE_TAG}`,
  './assets/matchroom/arena.webp',
  `./assets/matchroom/arena.webp?${CACHE_TAG}`,
  `./assets/club.css?${CACHE_TAG}`,
  `./src/ui/academy-entry.mjs?${CACHE_TAG}`,
  `./src/ui/club.mjs?${CACHE_TAG}`,
  `./src/ui/scorer.mjs?${CACHE_TAG}`,
  `./src/ui/foyer.mjs?${CACHE_TAG}`,
  './assets/matchroom/flight.webp',
  './assets/matchroom/snug.webp',
  `./assets/matchroom/snug.webp?${CACHE_TAG}`,
  ...['anton','barlow-condensed','manrope','caveat','fraunces','jetbrains-mono'].map(font => `./assets/matchroom/${font}.woff2`),
  './assets/favicon.svg',
  './assets/apple-touch-icon.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/matchroom/spares.webp',
  './assets/matchroom/walnut.webp',
  `./assets/matchroom/walnut.webp?${CACHE_TAG}`,
  './assets/voice-digests.json',
  `./src/main.mjs?${CACHE_TAG}`,
  `./src/engine.mjs?${CACHE_TAG}`,
  `./src/pro-routes.mjs?${CACHE_TAG}`,
  `./src/bots.mjs?${CACHE_TAG}`,
  `./src/game/config.mjs?${CACHE_TAG}`,
  `./src/ui/interval.mjs?${CACHE_TAG}`,
  `./src/game/interval.mjs?${CACHE_TAG}`,
  `./src/game/locker.mjs?${CACHE_TAG}`,
  `./src/ui/locker.mjs?${CACHE_TAG}`,
  `./src/ui/venues.mjs?${CACHE_TAG}`,
  `./assets/locker.css?${CACHE_TAG}`,
  `./assets/navigation.css?${CACHE_TAG}`,
  `./assets/case.css?${CACHE_TAG}`,
  `./assets/finish.css?${CACHE_TAG}`,
  `./assets/broadcast.css?${CACHE_TAG}`,
  `./assets/foyer.css?${CACHE_TAG}`,
  `./assets/match.css?${CACHE_TAG}`,
  `./assets/scorer.css?${CACHE_TAG}`,
  `./assets/pocket.css?${CACHE_TAG}`,
  `./assets/oche-view.css?${CACHE_TAG}`,
  `./src/ui/pause.mjs?${CACHE_TAG}`,
  `./src/ui/collection.mjs?${CACHE_TAG}`,
  `./src/render/showcase.mjs?${CACHE_TAG}`,
  `./src/game/mastery.mjs?${CACHE_TAG}`,
  `./src/audio/mix.mjs?${CACHE_TAG}`,
  `./src/audio/room.mjs?${CACHE_TAG}`,
  `./assets/music/ambience/crowd.mp3?${CACHE_TAG}`,
  `./assets/matchroom/terrace.mp3?${CACHE_TAG}`,
  `./src/game/grouping.mjs?${CACHE_TAG}`,
  `./src/audio/voices.mjs?${CACHE_TAG}`,
  `./src/ui/cast.mjs?${CACHE_TAG}`,
  `./src/ui/trev-portrait.mjs?${CACHE_TAG}`,
  `./src/ui/real-oche.mjs?${CACHE_TAG}`,
  `./src/ui/daily.mjs?${CACHE_TAG}`,
  `./src/ui/chalker.mjs?${CACHE_TAG}`,
  `./src/ui/chalkpad.mjs?${CACHE_TAG}`,
  `./src/ui/golden44.mjs?${CACHE_TAG}`,
  `./src/ui/pub-modes.mjs?${CACHE_TAG}`,
  `./src/render/textures.mjs?${CACHE_TAG}`,
  `./src/render/number-ring.mjs?${CACHE_TAG}`,
  `./src/render/geometry.mjs?${CACHE_TAG}`,
  `./src/render/lighting.mjs?${CACHE_TAG}`,
  `./src/render/quality.mjs?${CACHE_TAG}`,
  `./src/render/dart-rig.mjs?${CACHE_TAG}`,
  `./src/render/impact.mjs?${CACHE_TAG}`,
  ...['trev','kev','bev'].flatMap(who => ['hype','neutral','proud','tease'].map(face => `./assets/cast/${who}_${face}.webp?${CACHE_TAG}`)),
  './assets/cast/trev_neutral.webp',
  './assets/cast/trev_proud.webp',
  './assets/cast/trev_tease.webp',
  './assets/cast/trev_hype.webp',
  './assets/cast/bev_neutral.webp',
  './assets/cast/bev_proud.webp',
  './assets/cast/bev_tease.webp',
  './assets/cast/bev_hype.webp',
  './assets/cast/kev_neutral.webp',
  './assets/cast/kev_proud.webp',
  './assets/cast/kev_tease.webp',
  './assets/cast/kev_hype.webp',
  `./assets/rivals/big_dave.webp?${CACHE_TAG}`,
  `./assets/rivals/steady_eddie.webp?${CACHE_TAG}`,
  `./assets/rivals/nervy_nigel.webp?${CACHE_TAG}`,
  `./assets/rivals/treble_hunter.webp?${CACHE_TAG}`,
  `./assets/rivals/pub_shark.webp?${CACHE_TAG}`,
  `./assets/music/a1_east_end_rhodes.mp3?${CACHE_TAG}`,
  `./assets/music/a2_velvet_b3_soul.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_ally_pally.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_boozer.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_league.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_sunday.mp3?${CACHE_TAG}`,
  `./assets/music/b1_sunday_acoustic.mp3?${CACHE_TAG}`,
  `./assets/music/b2_mile_end_twotone.mp3?${CACHE_TAG}`,
  `./assets/music/c1_velvet_80s_juke.mp3?${CACHE_TAG}`,
  `./assets/music/c2_ally_pally_walkon.mp3?${CACHE_TAG}`,
];

async function pool(list, job) {
  const queue = list.slice();
  let failure;
  async function next() {
    while (!failure&&queue.length) {
      try{await job(queue.shift());}catch(error){failure=error;}
    }
  }
  await Promise.all(Array.from({length:5}, next));
  if(failure)throw failure;
}

// Read a take once. The cache and the player receive the bytes we
// actually hashed, without holding open a second branch of the stream.
async function verifiedBytes(response,expected){
  if(!response?.ok||!expected)return null;
  const bytes=await response.arrayBuffer();
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  const hex=Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('');
  return hex===expected?bytes:null;
}
function buffered(response,body){
  const result=new Response(body,{status:response.status,statusText:response.statusText,headers:response.headers});
  // fetch already decompressed the body. Wire lengths may no longer match.
  for(const name of ['content-encoding','content-length','transfer-encoding'])result.headers.delete(name);
  return result;
}
// A brief edge failure should not cost a whole installation. Retry only
// the affected request, once. Honour backoff longer than 2s by deferring.
async function download(url){
  let response;
  try{
    response=await fetch(url,{cache:'no-cache'});
    if(![408,429,500,502,503,504].includes(response.status))return response;
  }catch(error){
    if(self.navigator?.onLine===false)throw error;
  }
  const hint=response?.headers.get('retry-after');
  const delay=hint?Number(hint)*1000:600;
  if(!Number.isFinite(delay)||delay>2000)return response;
  await new Promise(resolve=>setTimeout(resolve,Math.max(delay,250)));
  return fetch(url,{cache:'reload'});
}
async function put(cache,url,digest,prior){
  const expected=digest||coreHashes[url.slice(2).split('?')[0]];
  // A cache hit from a previous release is just a candidate. An exact
  // match avoids downloading the same artwork and music on every update.
  if(prior&&expected){
    const saved=await prior.match(url,{ignoreSearch:true});
    const bytes=await verifiedBytes(saved,expected);
    if(bytes)return cache.put(url,buffered(saved,bytes));
  }
  const response=await download(url);
  if(!response.ok||response.redirected)throw new Error('Missing game file '+url);
  const type=response.headers.get('content-type')||'';
  if(type.includes('text/html')&&!url.endsWith('.html'))throw new Error('Invalid game file '+url);
  if(expected){
    const bytes=await verifiedBytes(response,expected);
    if(!bytes)throw new Error('Incomplete game file '+url);
    return cache.put(url,buffered(response,bytes));
  }
  if(url.endsWith('.html')||url.includes('.mjs?')){
    const code=await response.text();
    const wrong=[...code.matchAll(/\.(?:mjs|css|webp|mp3)\?(v=\d+)/g)].some(m=>m[1]!==CACHE_TAG);
    if(wrong||url.endsWith('.html')&&!code.includes('src/main.mjs?'+CACHE_TAG+'"'))throw new Error('Inconsistent game version '+url);
    return cache.put(url,buffered(response,code));
  }
  await cache.put(url,response);
}
const directory='./assets/trev_voice/';
const voiceUrl=id=>directory+id+'.mp3?'+CACHE_TAG;
async function voiceBank(cache){
  return (await cache.match('./assets/voice-digests.json')).json();
}
async function olderKeys(){
  const version=key=>Number(key.slice(prefix.length+1));
  const keys=(await caches.keys()).filter(key=>key.startsWith(prefix+'v')&&version(key)<version(CACHE_NAME));
  return keys.sort((a,b)=>version(b)-version(a));
}
async function keepDownloads(cache,keys){
  if(!keys.length)return;
  const bank=await voiceBank(cache);
  const carried=new Set();
  for(const key of keys){
    const old=await caches.open(key);
    const files=(await old.keys()).map(r=>new URL(r.url)).filter(url=>url.href.startsWith(new URL(directory,scope).href));
    const ids=new Set(files.map(url=>url.pathname.split('/').pop().replace(/\.mp3$/,'')));
    // Only migrate opted-in or played files. Download a replacement
    // when an earlier recording with the same name has different bytes.
    const before=await old.match('./assets/voice-digests.json')||await old.match('./assets/trev_voice/manifest.json');
    const oldData=before?await before.json().catch(()=>null):null;
    const required=Object.keys(oldData?.clips||oldData||{}).filter(id=>Object.hasOwn(bank,id));
    const full=required.length>0&&required.every(id=>ids.has(id));
    const keep=Object.keys(bank).filter(id=>(full||ids.has(id))&&!carried.has(id));
    await pool(keep,async id=>{
      const url=voiceUrl(id);
      const prior=await old.match(url,{ignoreSearch:true});
      const bytes=await verifiedBytes(prior,bank[id]);
      if(bytes)await cache.put(url,buffered(prior,bytes));
      else await put(cache,url,bank[id]);
      carried.add(id);
    });
  }
}
// A republish with an unchanged version must never start writing into the
// running worker's cache. Old incomplete generations may be retried.
async function checkTarget(){
  const active=self.registration.active;
  if(!active||!(await caches.keys()).includes(CACHE_NAME))return;
  const tag=await new Promise(resolve=>{
    const channel=new MessageChannel();
    const timer=setTimeout(()=>{channel.port1.close();resolve(null);},3000);
    channel.port1.onmessage=({data})=>{clearTimeout(timer);channel.port1.close();resolve(data);};
    active.postMessage('version',[channel.port2]);
  });
  if(!tag||tag===CACHE_TAG)throw new Error('Use a new game version');
}
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    await checkTarget();
    const cache=await caches.open(CACHE_NAME);
    try{
      const keys=await olderKeys();
      const prior=keys.length?await caches.open(keys[0]):null;
      await pool(CORE_PRECACHE_URLS,url=>put(cache,url,null,prior));
      await keepDownloads(cache,keys);
    }catch(error){
      // The pool has drained. Incomplete releases must not be mistaken
      // for installed games by the next upgrade.
      await caches.delete(CACHE_NAME);
      throw error;
    }
    await self.skipWaiting();
  })());
});
// Keep one previous release for open matches. Release its storage when
// a single current document checks in. Leave future installs alone.
async function retire(currentId){
  const previous=await olderKeys();
  if(!previous.length)return;
  const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  if(tabs.some(tab=>tab.id!==currentId&&tab.url.startsWith(scope.href)))previous.shift();
  await Promise.all(previous.map(key=>caches.delete(key)));
}
self.addEventListener('activate',event=>{
  event.waitUntil(retire().then(()=>self.clients.claim()));
});

let downloading=null;
async function status(cache,download,report,repair=false) {
  // A registration can survive the loss of cached game files. Recover
  // only missing files on request, with the same checks as an install.
  const existing=new Set((await cache.keys()).map(r=>r.url));
  const missing=CORE_PRECACHE_URLS.filter(url=>!existing.has(new URL(url,scope).href));
  if(missing.length){
    if(!repair)return report({state:'incomplete'});
    await pool(missing,url=>put(cache,url));
    return status(cache,false,report);
  }
  const bank=await voiceBank(cache);
  const list=Object.keys(bank);
  const remaining=list.filter(id=>!existing.has(new URL(voiceUrl(id),scope).href));
  const total=list.length;
  let saved=total-remaining.length;
  if(download&&remaining.length){
    if(!downloading){
      downloading=pool(remaining,async id=>{
        try{await put(cache,voiceUrl(id),bank[id]);saved++;}
        catch{/* Misses are counted after the batch and can be retried. */}
        if(saved%14===0)report({state:'progress',saved,total});
      }).finally(()=>{downloading=null;});
    }
    await downloading;
    return status(cache,false,report);
  }
  report({state:'ready',saved,total});
}
self.addEventListener('message',event=>{
  if(event.data==='running:'+CACHE_TAG&&event.source?.id){
    event.waitUntil(retire(event.source.id));
    return;
  }
  if(event.data==='version'&&event.ports[0]){
    event.ports[0].postMessage(CACHE_TAG);
    return;
  }
  if(!['voice-status','keep-voices','repair-game'].includes(event.data)||!event.ports[0])return;
  const report=data=>event.ports[0].postMessage(data);
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache=>status(cache,event.data==='keep-voices',report,event.data==='repair-game'))
    .catch(()=>report({state:'unavailable'})));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(scope.href)||req.headers.has('range'))return;
  const url=new URL(req.url);
  const local=url.pathname.slice(scope.pathname.length);
  const navigate=['','index.html','oche_light.html'].includes(local);
  if(!navigate&&!/^(assets\/|src\/|vendor\/|manifest\.webmanifest$)/.test(local))return;
  event.respondWith((async()=>{
    const tag=url.searchParams.get('v');
    if(!navigate&&tag&&tag!==CACHE_TAG.slice(2)){
      // A page already at the board must not receive the next release's
      // code under its old URL. An old voice is usable only by its digest.
      if(!/^\d+$/.test(tag)||Number(tag)>Number(CACHE_TAG.slice(2)))return fetch(req);
      const cacheName=prefix+'v'+tag;
      const old=await caches.match(req,{cacheName});
      if(old)return old;
      const id=/^assets\/trev_voice\/([\w-]+)\.mp3$/.exec(local)?.[1];
      if(id){
        const bank=await caches.match(new URL('assets/voice-digests.json',scope),{cacheName});
        const expected=bank&&(await bank.json())[id];
        if(expected){
          const response=await fetch(req);
          const bytes=await verifiedBytes(response,expected);
          if(bytes)return buffered(response,bytes);
        }
      }
      return new Response('',{status:409});
    }
    const cache=await caches.open(CACHE_NAME);
    // An HTML document belongs to its matching modules and assets.
    const cached=await cache.match(navigate?'./'+(local||'index.html'):req);
    if(cached)return cached;
    try{
      const response=await fetch(req);
      if(response.ok&&!response.redirected&&url.searchParams.get('v')===CACHE_TAG.slice(2)){
        const voice=/^assets\/trev_voice\/([\w-]+)\.mp3$/.exec(local);
        if(voice||coreHashes[local]){
          const expected=voice?(await voiceBank(cache))[voice[1]]:coreHashes[local];
          if(!expected)return response;
          const bytes=await verifiedBytes(response,expected);
          if(!bytes)return new Response('',{status:502});
          try{await cache.put(req,buffered(response,bytes));}catch{/* playback still works when storage is full */}
          return buffered(response,bytes);
        }
        try{await cache.put(req,response.clone());}catch{/* quota reached */}
      }
      return response;
    }catch{
      return await cache.match(req,{ignoreSearch:true})||new Response('',{status:504});
    }
  })());
});
