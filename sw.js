// Install complete game versions. An interrupted release must never replace
// a working copy. Isolate caches by path for shared static-hosting origins.
const CACHE_VERSION = 'v175';
const CACHE_TAG = 'v=175';
const scope = new URL(self.registration.scope);
const prefix = 'chalk-glory:'+scope.pathname+':';
const CACHE_NAME = prefix+CACHE_VERSION;

// Publishing adds hashes of the final files. A raw checkout also runs
// directly and checks versioned imports without requiring a build.
const coreHashes={"assets/analysis.css":"3ae61ba66ee8914217b5924339d8acad1cdf5459d42a25b53a5adfe64533fe8e","assets/apple-touch-icon.png":"11cb023d7e3989ad3aa86b3322047af12fed2cbabc1ab687942dc96362c695c6","assets/broadcast.css":"60ba5af7bb31fee965454e5fbad06cdabb420c3633237deee88dad2ee149b3f6","assets/cabinet.css":"bb871f3c385a17a942902a58e0c81466ccb32170511e31b957ec2730f10353c3","assets/calendar.css":"2c04756923010d275788857fbe175367d52af9c99ad0b181e2117f52d447fd31","assets/case.css":"3617a92c8716eeb7b70f2f13ea4ee5e12bc05972db954c6436c42414b3c155c7","assets/cast/bev_hype.webp":"d068afc2ec6009257ad196dac24efe01503c76cf1c8258d4055d59f9c9445289","assets/cast/bev_neutral.webp":"fb6cbc3eb7306f7f82e69a7cc9d13ef072e25db6dbfcfacd14db8e6550616d9f","assets/cast/bev_proud.webp":"91ce1ec12dff7b7280d76a1617d41630cf9f526e99280bc1dd6ec0cd2a1d27e3","assets/cast/bev_tease.webp":"b6f7956297a4724b9bdfae5de827cb72857e19cc0f74c16d96fbf1e9672596ae","assets/cast/kev_hype.webp":"088771932b9dd2622702839f71d35e63d9292b3bcc17e4c741c044ea885c8c21","assets/cast/kev_neutral.webp":"576e8f7879f6ab7ade48ab583382c1e0697575dfe664218d13c6d4fc754671ba","assets/cast/kev_proud.webp":"ed80e03dbb78b1ecc8c666a86d93175df86cc076558ef927450df22b3611326d","assets/cast/kev_tease.webp":"f3b96c95fa4c03debefc85bfbd78c2ae5174265b4dc067b35f082e3014323507","assets/cast/trev_hype.webp":"f605f9075637e92bb3823f27e2b2d9d19083030af9ac99e6347185e379184900","assets/cast/trev_neutral.webp":"41342e331f8482b9a0f27154c19339ec729e78304ddffe4dc80109693935942b","assets/cast/trev_proud.webp":"4f4c280523b6953f92bf8635798cbd25823bd881eab92279f2fbef91701b3919","assets/cast/trev_tease.webp":"415ff9db7a2322cd7b9ed0561b436666f46ace35bb35f4e0ecfcfcb909ba5195","assets/chalk-duel.css":"0b6a8b51c4eae2ce570b7f834432e28c41822bc0be434b5b1001f3efd968ab3b","assets/checks.css":"6e9a066f5b780cb85699742eb77dbbe562e271c0706b905da2b4274f45a53501","assets/club.css":"dcfb6aa8e100dd55edf45fd4b336ede344d7d26e69a47d1d2415a5c4e9bd1348","assets/coach.css":"64ec4ca09f07fa80d16e733514f54ba5ccd23032924cc33bc2009c4707559867","assets/coaching/three-throws.mp4":"797026167b73be7213078afe6d45c24be74d8f6d5b39f5d4b45e78868e4d3e1e","assets/commentary.css":"e54bfd8962d42e695066b6f13417d8592250cff5536303d7b2eee19ac246bf12","assets/drill-phone.css":"e60c55a30f71ef5be5c678cea5dc0f4986b8de3f2bc68b092a5cca952f74011f","assets/exhibition/ada.webp":"f83730271d0f26ef2a292df3762c713c85b3eb8d8b29e8c744142994c91f99b1","assets/exhibition/alf.webp":"501456a9c41ea4a96eb643335ad664e5a5f1e1433b0d576fa64585b1a3e18153","assets/exhibition/basil.webp":"6fe67276f9bc28bbdb1aba12d7125e5abe6a62c9dd3c7bb0345884e19c8cd722","assets/exhibition/brock.webp":"c1a85343f83fa7b4dd1c73a5fda076010f802bc2977c24f8d843c5785390c81b","assets/exhibition/chip.webp":"8b1c5be14de33c2553f7491b0204d95f0d4fa0c49fe5faae109272a07477605d","assets/exhibition/dino.webp":"0306ea004fcd2ce2c81fd4d12a30e8f7ca2c21b1040d580704098081391e43c2","assets/exhibition/dot.webp":"6e6d5465d126cd81f2e6813a507188de8ad13e9f90a0b4b662ecba6d4305c96b","assets/exhibition/eli.webp":"bd61dd59e43f5675b7da1331c4857a32ebcb488bf3dc2534408461897d43d194","assets/exhibition/ezra.webp":"299db7f783e6b81a32c05f41cca142d65dc6057ba81d78e5cc58c7402822c831","assets/exhibition/flash.webp":"720d8c6367ef3c5de657a1e5882dca98dc42645ce073c9f09f3db9661402bffc","assets/exhibition/flo.webp":"d7c347387c260ebc25107a574061cc805712b815836be4ac9283896a721b2ae0","assets/exhibition/frank.webp":"a48091bc67694e93a03e22f27c277ae037fc942d76e9396a7413de4bbae0ccc1","assets/exhibition/gauge.webp":"729bca17f78feb7a0122284b42ed5917cdfb8638a8c7774243e3e51a861210bd","assets/exhibition/gus.webp":"359a1efb4478afcdc119d5b2523757b5be3ffe8cdc1e986445f7df06d4426ccb","assets/exhibition/ice.webp":"d56be82461c65f601d74cba7c62d57171e666b3e3be4654244fa7310e6887bd6","assets/exhibition/ida.webp":"6dabfa58f328ceea06f3f8bfec1ab39e9bdd203ede252b6c94d62e780bb65877","assets/exhibition/ivy.webp":"66d1e82377e2f177ddb88f6580e1d039425ae663eb46c87d3c0d6b366401816e","assets/exhibition/joy.webp":"08e2c08123bfaa0a7b5320c616df12d0f68794a0bd10b13bc844a162d13d6d59","assets/exhibition/kit.webp":"2230240bc69dc4a01d211dd692f272ccd5b0e12e8a1372845f899e8892f9b023","assets/exhibition/len.webp":"05a2c3314de4998ddb4080fe7b61b668e3f0704e49379120cb8090f7191990cc","assets/exhibition/lex.webp":"ae607175f174ee06aeb26a289e536fcbf0ebb920029e8f3debf96c4b195ef850","assets/exhibition/marge.webp":"f915c67f1fb0a87b3defa9fc80989b2e7197a408fc475983ea60246ccf7be9b6","assets/exhibition/mo.webp":"2236c6f17feb0ca1803570466894726564d4c741ff0a6f027b776e3cf38c21c5","assets/exhibition/nell.webp":"982fc4dbe161fed229e4fd2200db8a958e014eb126ace62920d5b5228e278205","assets/exhibition/nora.webp":"5d19a870a48eec0aab7023e1f5c19af8c1d5bf849632240ec8e8210d7d170a12","assets/exhibition/pat.webp":"f1c9650cc65e0f577443f0caf1f46e8d13affeb9762ce55f1aae9d83dd677f44","assets/exhibition/pearl.webp":"9c3777af8f98a115cc0b5996107256a00ed173a2b7ca7f113319cb5596a92c3f","assets/exhibition/pip.webp":"682cc0c3fd83aaca32a3947a74a78addf0354205dbeb776d4382425f1ccfdbd0","assets/exhibition/raf.webp":"d7e1ab59428dd00341c22054baf72103a37b5c5a5ecce535b807b0e511609607","assets/exhibition/reg.webp":"f55299f6d49f0215f51fc987c80fcc084cad818489c0831ba3cf846bb757648b","assets/exhibition/remy.webp":"7b59fc6db68f88eb86abdd6a42c53a9be5a5cd54f6a2a4ce6d1873712c2c3808","assets/exhibition/rhea.webp":"109632f4d68f8c9d519b909033abf94574701ad060a4ea705bf762b91963e443","assets/exhibition/riff.webp":"39ef4ab0f36901f9eaeabbdbffdee54000a42f4667dbc53a8ae7c2a158c122c2","assets/exhibition/rory.webp":"af49561e89230d6291b0afba05220d70f3eb1add4e4a56fb79920dd61b5ab947","assets/exhibition/sal.webp":"57e7f2d4f1114019675c05dad5dca41916f54683326aaa9d3fbcf94f34f6a6a9","assets/exhibition/sid.webp":"368ab6806e5dc9ded7e0e89550edb113bba013de8cd2c1ca68a9778a9fc801d9","assets/exhibition/silk.webp":"eab647766d327abf2f4f474b155589304905d90bb30313981bfdf8383be08d7c","assets/exhibition/stan.webp":"d2a00ae0ec951a68a0d1b14fdef5bc87b80edc79b4fa71e59d2472dcf7af6eb5","assets/exhibition/tess.webp":"2ec6d14ecce0067e7c761ab1df2529f8d28bc431067b7ad5441baf8ac460096f","assets/exhibition/vera.webp":"ad5e0486ef6377ff0690a35b4e15a30d60712dd9b08a1b52732544eb6bb262aa","assets/exhibition/vito.webp":"a48a89c6cbf901304ba3a6e216b43c35bdc8bf58df2811de6649283f958544ea","assets/exhibition/zap.webp":"1836b077c2574868116d295353d5f86ad8017f94898873b4ad23ec81eba22d1a","assets/favicon.svg":"e26715a989a50206b8c28c0581577c686ebc8355cf0f09d86701a124dcba4798","assets/film-room.css":"0c6ca384f2184ae12ebc841a1a1734fa35e8c93780f1b5d9de3840f185a2a7f1","assets/finish-class.css":"6f46ffaedfe89fdddf6a4419189f4b9b1b66de8d60a1e4d4da87155dffe5f278","assets/finish.css":"b2b852d629790921c0a8c705091c505d1fa80d65d919efe0b16ef2d02d91f293","assets/first-visit.css":"eb05c76b77f671085dfa4de4723faccd812c48c30d9f36aea4f1435aa866fb96","assets/foyer.css":"78eaec30151896ee068dcbf393909d26739d16ad74088980b6ab43ef49a9ea59","assets/gear.css":"054f645d31111bb2477da1379793073b06cfa286443117fe61fbc1c08b443ec6","assets/hold.css":"3d7fc05f93e3db74b9b9b9683306591f4fecda59edc4fe1e31cceb09dc3a5ca8","assets/home-board.css":"f06d5b3444e90dc8d95d56606bf7e396fa07ef9ad852f3ad45bf6044672dd6c7","assets/home-spot.css":"d72d14a036752714c0dbd89252267632491fd165b7327e8c78a1a6e2db15bb8e","assets/icon-192.png":"96a6f19c7c75d4eff08854aa49740e251ad110b52111ee9d1b3631eda122d043","assets/icon-512.png":"0a1f555788278afee5da29964116f9c3b8b749d11ddf1c7bdc3dfe4d7203f68c","assets/lie.css":"a300d8b57f0a07e7793ff81347b569dd3fea35ada5fa6acc782e7c65374549a1","assets/locker.css":"98d2740908ea689c0a9796e8008d97af3be655bd0a52026be871482680e47b8a","assets/match.css":"8409cede402cd719ae22f41df643184709b2e19935ae64f9c925ce6b078a5524","assets/matchroom.css":"efe0da751e67293179884cc8f2a0682c7b28046bac2174f65048ae4dd81a168e","assets/matchroom/anton.woff2":"d0fa07ff63dd60cbc0e2f58e29c802dca2a5ae0276c999f59c6111ab7bbaec3b","assets/matchroom/arena.webp":"45ab1d864d1e5fde2bd5305b345297022986b5bd160d10034c9f7dc66530037b","assets/matchroom/ballroom.webp":"64088942b784e5b7c4b23e38750d480f2abd8b307d4fc39ea10af3cfe7a66d75","assets/matchroom/barlow-condensed.woff2":"3787a5a419171630e6890cfa47c4da067474d005cd0ff8dc11ec090fdc3ee2b8","assets/matchroom/blackpool.webp":"f5ce47fe14b554c22099afcee5d2ecc33ef62c86e963ac3580a9fc3db7ea8bd0","assets/matchroom/boards.webp":"b8265c2e5388ea5014eab086a49e621dbf8abebf37305ae3532d79525c5d2852","assets/matchroom/booth/gallery.webp":"358ce84c73eda9726e531adc0697a63e8a2617605749ae4493f8879c83f0d215","assets/matchroom/booth/pair.webp":"77c59b18b76d6bf70c6e4136b96aa9c39466b0298a2e0b22e196e1e087cb2faa","assets/matchroom/case.webp":"42cded46b4772c623130321386cb60faa0695c62b1bb3b6e64ca0139c61acb2a","assets/matchroom/caveat.woff2":"891951df5e8b5b0f0bc760d31375405e795c666b5add70437de12d4a6482b33f","assets/matchroom/club.webp":"a77ad27539b57542e7941703a8d6fc98c18ecc1c0261b839ab5fb15c0269d734","assets/matchroom/coast.webp":"69917fd510a4fa1b1c0c98a361705d9624267f03bf809b02e2ea204e88bab9aa","assets/matchroom/copper.webp":"804cfa7bd00580958f4792f366bbe6dbdbae85a2aa46e9b5f9a75abb8790a0ad","assets/matchroom/entrance.webp":"b21c88271dff77161f92ffd105cee1329ca17f78a9dbc141d59cc9e931a70139","assets/matchroom/europe.webp":"a821110403d96275bca4285c9f6d4a792a8822f8089132fbb343c87867ebb498","assets/matchroom/film-comeback.webp":"9beb5f63ac6834af86c728f10a72a55494b8a3d743c9f6b05faf96f31b443c9b","assets/matchroom/film-nine.webp":"b498c12a1465762c5f5819fc8565fec677d8ec5be9fbf69802abe44d7b03b355","assets/matchroom/film-wire.webp":"74e9de25f9c576fdfaf7504f4c194c21144962b48b376005fdac0f72b2efa6ae","assets/matchroom/flight.webp":"49b13d29dd1a9afe21f219f11a9e45207669c7e8bc8bc364b1d489ca56535c8b","assets/matchroom/fraunces.woff2":"0c1f61f79bbc1ee1676e9e84cc062066b4ec64ed48d29b9a18526da5aeab245b","assets/matchroom/gallery.webp":"71a97bf3f34f7e8352219e656c01fae16bfac2c8910ad9ae98c50f4cab437c54","assets/matchroom/grandstand.webp":"c3f71ff826d37419e2db9e6226d1a2244c4e3ed54751c4d1aea7938158ee8403","assets/matchroom/home.webp":"af3232b0b96920df43c63df22931165a92355f639f959f41963f668f69e9cb25","assets/matchroom/honours.webp":"7a5d040ade73a16196148cba2292ccfdfe53a326eaaf85550eeec3702a4a8890","assets/matchroom/jetbrains-mono.woff2":"18be452724bfdc236c074ca94a249a7f41a86752c7d04ab258ce9ed5651f6a7e","assets/matchroom/league.webp":"294f3f14666f9caaf47a325c6244a233d085ad12226be0222afbd21fb1560e35","assets/matchroom/manrope.woff2":"8c2def024c1bf31aacf3624ae3c4d701269b4ec3dc765c04830839f0d36b2d9e","assets/matchroom/marquee.webp":"9c59f241a2a65049d4faad37f348a952af305dab7312279d124cdd0de36aa4ab","assets/matchroom/masters.webp":"31151940e0b3de8e0463e65330c1725b86c6d33fa156f20926dbd9f215044855","assets/matchroom/medals.webp":"79eaf95d3d23521e6fb51791393b78b474583895b472a8ae49b6c9cb2e5e1731","assets/matchroom/palace.webp":"f6c1a4a5dc66cb9b3beedc59297dba40f693a547bdd19aff6cf3109d5a1995fc","assets/matchroom/pavilion.webp":"d1aaf86b47af1480ae881f49b3b6349e31694f583cea5799922a5ecf7a4805ac","assets/matchroom/podium.webp":"31ec83d6d7c06d429b8afbc66f49104a053547a1354b4c464905f0c6f4c836af","assets/matchroom/showtime.webp":"12b35fcacd114b7d35cfeba8784b33e762f0528a9f302c7cec63d709c7073878","assets/matchroom/skytower.webp":"20e6c1f62fa134772da96e6ed4811d20bb7bbb871bfd1f1aaf0d20f73e4d6dd5","assets/matchroom/snug.webp":"0cbd7b3e0150a4f503a31c2c72f3e1cf6b38974c610ff8f1c84bd22e59c51aa0","assets/matchroom/social.webp":"48d913a93e49b600be900942781db40626be8b185d45fabb16d2ff8aacc9e2e8","assets/matchroom/spares.webp":"7b8bba4def9029bae9a3b83cec1e74fc3bd75e7d81fe0eacc8bcbd4d9064043e","assets/matchroom/sunday.webp":"cf84bdc1687d3930e2f05e29637fec28bf2ddce35aa4902309ea9aa3dc7cfb1a","assets/matchroom/terrace.mp3":"e50ca0ae765715dee84100b55895ceddcd77741c32c10610f20b162973c5caf2","assets/matchroom/tokyo.webp":"d2537c74b4660ef8a964fb74d899ad231f63d0fa8f1b3b59b2d505dbbaa7a36a","assets/matchroom/tour.webp":"72ebd2ebab0f5f8c3df1fe632779fe319fa4c66df3dcc58ba50ac00292365be1","assets/matchroom/trophy.webp":"56226ce4c60e86c19db65c62e3cd5553fb6f9296b106c1e679b6c255bf255d4e","assets/matchroom/vegas.webp":"6de02144579811b612cfb068fd56efbbef2f5049c0a91314177149b8a4646b0e","assets/matchroom/walnut.webp":"133237ecea40688500d6b1382f93bd7d236a9a5ed0261d422769215d5256b8ec","assets/music/a1_east_end_rhodes.mp3":"2912fa9f7f01dc644b1b45e42b5ceadef72a69fcd8813eb68a61f1229f219fc8","assets/music/a2_velvet_b3_soul.mp3":"4e90ff6f7d3f2086bda92dfa616ca38792387c8752f8c406e7ea0a5928d2b8cc","assets/music/ambience/crowd.mp3":"f84daa9f8b206b66032ff58776f04cc16e6e8d0a8ce0b5d15d94a9a6af8533ed","assets/music/ambience/pub_ally_pally.mp3":"637f6099e59b4a641dd425fca1232a9d0e1621fb6bd7efa9e636596225c26f46","assets/music/ambience/pub_boozer.mp3":"e9c2d11ea452a4e9652eaa402d817e8d540217fad7f51da9e7dc886fbfc71d7e","assets/music/ambience/pub_league.mp3":"c9cdd95de0fcc8b3ac133bf0dc3eb16b8039e2637c736ccff75ce6d4a16ba859","assets/music/ambience/pub_sunday.mp3":"fe4394c58237ff8f68e60943003638f609739816825b49dddc5834dd97ff1d21","assets/music/b1_sunday_acoustic.mp3":"49742feabd4507a03af8d17d5367850821380fce2f05080f6fced80c02b9414b","assets/music/b2_mile_end_twotone.mp3":"499ddf222c8ec4a66c8b412745cd7b52e24eb65ce5dde4c37e1ed0c66e8152a4","assets/music/c1_velvet_80s_juke.mp3":"6cf0dfc33dbca0ef8c8fcc20a1606b45c206ef0177461dd401c78de6edc0a614","assets/music/c2_ally_pally_walkon.mp3":"b03dba7100ac07583c363bd02fc026c313031e8b5a591d035e47726bbe4f7653","assets/navigation.css":"bc078c5f624b359cffd687889d0f15c3f9a6741cd712892374ec8b2ca9eba308","assets/nights.css":"d7e5917531589f5dd9a77293e7ca25028088096ea08db84b980d9e966b0056f1","assets/oche-view.css":"83f923f2e66347ee780087815f787fc0da92befe9379ef0785e5c1a1b75cb8b3","assets/oche.css":"87cccb45c0e36e8496cd4e828f0f9dea42f9f58ac2fe90ce2c1db7a0d7597aac","assets/pad.css":"fcf7a7a000500d1cfb16f2c3282068294d63067ed6b77e783549f5026dd5c865","assets/play-miss.css":"06c4f376cebf5f4bda6e265ff1f58a5ac2202dade3e597b7af2df18632ce25a1","assets/players.css":"505549f40de9dc94df67c528cccea60fb490387fe61ae4dade2420c362aad77a","assets/players/dot.webp":"9f40902b35cd3b47b31ef70fec7141324dcb648cba99a4cb2f1eb6c2f9216c14","assets/players/lineup-01.webp":"423017db692acf1f3701ff4fd174d22c417d8a20979007b9e6816880023ab19b","assets/players/lineup-02.webp":"2b20920d0221e3fdee0bb499ee6b3931d32e0dd248e67c7fb4796396fbf19356","assets/players/lineup-03.webp":"da12404f5be42b2f2c41758cd16c81bc7cf311b56719784506e7c7a78352f206","assets/players/lineup-04.webp":"8e337f62b8e45864e2a269076fb50890bf768d98b91a0721b1019e3aae725983","assets/players/lineup-05.webp":"da27b488acac6ecc60eeb7f6f0662751306bc7d5900e141126251e0c10e64248","assets/players/lineup-06.webp":"c2e7bc04d93a2729ddd1c461dba06962b360025d35bcccc9605c2a4f376dae06","assets/players/lineup-07.webp":"e3d6217e06279eeb31f18399d2b28b6b77ac0dfcad970a635b3b00299a9f90fa","assets/players/lineup-08.webp":"71747bdd5921de1d5df2f73b1fb94f53e8c33f7b289c02639222e26cdee13e1b","assets/players/lineup-09.webp":"aa2478b37908144b932eb6778a3b5aca0dd12b93e2fd1983e216b300e69c0c5c","assets/players/lineup-10.webp":"41b3141d1efc68ac798bbbc67a699dd265bef2ac25aaf2668af600556553833f","assets/players/lineup-11.webp":"53a0ef4c5cd29fe9a65746b98aa0e365eec921e4f4885102519c1db2442210a0","assets/pocket.css":"620f4ac92c91d00d21d6ab5745bf84de69d3060d130b4bbfced9f6b7fd3f09ab","assets/range.css":"95cd1aa282596ae4e043328e5430a345b48635122543c276f4cb9668b996efb6","assets/rivals/big_dave.webp":"1f712abceb24cc8a12d5d32bd24edc862fa31ef265deef5c8239294db5357041","assets/rivals/nervy_nigel.webp":"04c1944c2750b55be572bcb3e509783e16ad989eb34ec99b2e1b018d7f0987af","assets/rivals/pub_shark.webp":"7096d8a5679ed48e45ad683a57988684fecb9805b0ffb00dfddcffcd367a8bc0","assets/rivals/steady_eddie.webp":"fe8a913b5c50d09910bd4bb0d0a5fc9a0aee93dce6589920cdd899f3350b5d76","assets/rivals/treble_hunter.webp":"05efdee9ea1db6b493c386043ecbbbd5d48bb528a7c71d07d4e1f13585c67dd4","assets/route-book.css":"e2ac621730b46ddd7f45b8f666f3d90a110026411de2c8385ce8343ed6041c31","assets/scorer.css":"8e3eddaf4db0c5ad49c15a80eb936fedc3b5f36a52ecc8c68e1803ec8603227e","assets/scouting.css":"2cf6910e46094e360f904336520125c353860a60c30fabac606e1676dc1a6def","assets/season.css":"92a790733da93a7dd4345e91b0e5e0b1501e50792edbc0b0602c98c7b4d2bd7a","assets/stance.css":"bdaa30454f02930b7f88a02abca6d89f08d322265232fd338bc31a523752a85e","assets/tour.css":"8755fc63e261772e715bd450c99369963f8fb1687343b7b3e6891be380399908","assets/treble-table.css":"b8b4dcb5627ff8a563eabcbc3dfa3c28a4674f28fc5426c88901fe198d2bbe53","assets/twenty.css":"a290f2260380b8a6d3d01b3ea384e9bcbbff610ec063a023bf7a49b20a65229d","assets/voice-digests.json":"be935a1f3163f8febe1e9a606998dc642c3c8da4ecdc3ea72fac8d4eb439816e","assets/walk.css":"edb2eb179cb7e084b1f368f3d5bd1d629acec563aaa51313e5a3de1521c9bcb2","assets/wire-call.css":"9f1c0c9661d6b12972bdef1e9d806fe63049bf01694be2a0056b13e4414efcf1","manifest.webmanifest":"4addd9637aee13d356aae333cb70faabcde692f2b8e151c06799e7b8e632221e","src/audio/broadcast.mjs":"4866b88af1791ea1ca99bd37cb1b57d4e1c51d5d3c53a021acaf820cdb9e9c35","src/audio/mix.mjs":"533cdd04d001d5f0295deb77a92f7f197fde0b45167f888dcf75893df0f9c3d0","src/audio/room.mjs":"b2c6cee518f17a039cf254ce84c076986874b3778cb58644cc5773de364f7736","src/audio/voices.mjs":"328d879d22ef21c2633787aa10bd140c9652aa8969196bae91953c26d2f49f70","src/bots.mjs":"e551dadcd843ba0cd36fb93e71f3aa4085b16b9911368c0a7886082da6786f3f","src/engine.mjs":"b76dae0c1012f81b822505ca86b398e1d7cab4b36c741bb9ef1d83cbd85fba5e","src/game/academy.mjs":"a24097eed1ace703d0a17b4b1151e2992565d63ce16b15216de01c1aea894613","src/game/actions.mjs":"2b74dfbf11dcaceb764985f0ee94e7b728611b86024eb49d68295b3864d0089c","src/game/black-white.mjs":"7011f30b7ad5d7e986f0adbaf4415241b80197fc7f4fd18deb059d45dcbc702a","src/game/board-advice.mjs":"e3309a8bd7baa41dcc3df0b05c27ad752a90ddcf8e36127d7049e14ca3bb7202","src/game/board-five.mjs":"16ca20362eeea1d71a15c7f907ca1642e2583c1d78cf2b038722e383805a5d77","src/game/board-handoff.mjs":"e8d14cd78f155706de81b029bb11a4078df7f87e3d63ce8fc0cd268c2c80cd2a","src/game/board-routines.mjs":"6029cac5c55737672ec4cb4cd0f011a19a0e0105fbb0cc59b9ec65b7397f8f50","src/game/board-tracker.mjs":"a7c2f005170c76873615e7a2b486670716d432c47d96d59396a4f23a932201f1","src/game/calls.mjs":"0130a9c93f48c6681c4709f12bc5b3270a5c7b87de5e3187c9d4cff66ee16ed9","src/game/campaign.mjs":"260b79d97a3004a3f67971f8e225920c806b2f34f6b05d7734bfb9e71e8476b2","src/game/chalk-duel.mjs":"280b9723ee23c8e584d76cd364fbd414574d735021c6241f08f78490169ac3f5","src/game/chase.mjs":"45558dc6d274155045c9146f1169fe04476703e75273820c0583b17a4b38a831","src/game/circuit.mjs":"45003c34aa1205aa9b195ac2fbe69343b612a0b4a0416471e591c192b1d3ba70","src/game/closing-beds.mjs":"d71af295b9431a8822c050cfa78a44fd641224b26020a8760a93c27a0edf49ae","src/game/coach-routines.mjs":"d843c36e4bccdae8e69be5097bc2f6ddcc9105f728a1afe3875c9a8fa44aa360","src/game/coach-tape.mjs":"a35dff1e76333f2053f5d3b9655972132746f5bb413da9d07b4b833b18187e3c","src/game/comeback.mjs":"c3b1fcc355a2ff98329ba9f34d4d12849fc354c1c881ba62559f9ee3664faea6","src/game/commentary.mjs":"b59eadb06e48359cd710bff47c7887502a954f1d365e18605597a4878a6a70da","src/game/config.mjs":"21b97870c84a20823ca253520c59a7b6367c6d352f2ee09636223c732494cb68","src/game/delivery.mjs":"a0ad58870ceac3c0354c9a57e6b51a5a4f94f450d2d080f72687cc8ba67791ef","src/game/draws.mjs":"3d596a140db371b5486be93284741692b0660531c2553e3a09afca87f9cc3aa0","src/game/drill-book.mjs":"1b07fe8d67d2b3be80aa936976261ae9c0f5d1e6d777f0ddcce0216c68392a78","src/game/drill-checkout.mjs":"4005017dcfb32ab054c2bdda1b38def52e53b7974a03641e6f06d950dccbffa2","src/game/drill-clock.mjs":"c3e8be7ee0ae4adbb6605e6bf4d9dba044f5739b2637e0439a25c42b7b3e8ab9","src/game/drill-courses.mjs":"95e65747c1c70370f1426c710d35094d9fa1a5c4cba38f19e03e35a8bd800da6","src/game/drill-doubles.mjs":"063926cfcaa643b945611921bce6c61234d71027aa0906c75084d91289d0b2fc","src/game/drill-events.mjs":"10519b4ff2d3e43f427ca30832b8c2db8f363c9177cf44b770e50db790831fe0","src/game/drill-finish.mjs":"04f250ecbefcace51b2587f6f147100394fb67e68eca6c6bb5cf201ac8d68083","src/game/drill-grid.mjs":"511d33b58d6ba8ca9ad618cd7ba107f8f34a3f1c2527ff87f4a310be3e9ef564","src/game/drill-library.mjs":"c9c9c57cb799456b183ef5c13dead8c1ed98e89be3408cf03c9cf5fe89efb1c7","src/game/drill-metrics.mjs":"e184d29dca98bba12696899fdf46e3b79c5452468d4c61dbd2020b3c6b0321dd","src/game/drill-partner.mjs":"61e0083706b5a8222c9fe9043d2099e2478e7b0d10683f6ff17aa853b77bd5f9","src/game/drill-routes.mjs":"95ff0ad02bcc90647b028267520dcb5e19e4388c4d105a7a58a4b4c8db5ad20d","src/game/drill-save.mjs":"6557c3e6559858d664ecfced3525d2f1e6bb15fb399fece3818b1991751ff1ba","src/game/drill-scoring.mjs":"fd95934c767e1513729e58aa9fc4a609189ec05d64b0d4a9216f06c293edb08f","src/game/drill-session.mjs":"f8656b4446db5ba6007a00421483082e100a2631176f7e882fba4eb442f33815","src/game/entry.mjs":"75e643eee23eed197e1293068788d66bed5e0a68167da946fba45172b30f3abe","src/game/exhibition.mjs":"1c098287b37e12f014ebb4da9451cf75da660513ec098a36a9209abf3d24378b","src/game/festival.mjs":"6fc7be823a65a11a6c2c0fa45d2bd3b1501d44e1a67b81974c083f0977a89865","src/game/field.mjs":"fc8b715952bd61ac7bd2182e6bc749ee5b67d9799cc816ec0ab0b5c720ea7999","src/game/film-geometry.mjs":"4dbebb44b6ba99acc8d1b06d72fd551e8a1bdbc5d4e8cf5895c21d4e195e8f78","src/game/film.mjs":"04a55deabd907afc2a104404f139cfc20f355f25b9667d91f5aff13355916029","src/game/finish-course.mjs":"221d2719e954bdda0e29f68b54aa0a8d9a3fbd9be79f1982e08bfcd6c9ff0e2e","src/game/finish-progress.mjs":"1baf292a94da6d313fff16ff67aaa388af02ff7326f91ba5c4d74f4dfceb3fc2","src/game/first-visit.mjs":"a0c7950665bb995bbf0c3a84a671276461619a4d66334cc01644dfa162afa600","src/game/five-note.mjs":"79a691a26bca57d6146cbeeb3dc703cf21ee86767c70263947ec8128ebb06f85","src/game/footwork.mjs":"c40c7f6ccb9fc6e94e0604d214b07fabb7472cc21dc2507d9e3f05d14945c945","src/game/form-book.mjs":"306a522a81a7329bfb550d6aae16284c5b24d0f21a05d5805a82d945fc93faaa","src/game/free-throw.mjs":"a71f547878fdf1cbb480c133140a7d62b5c1488c0e55ee8ed1e348e137b1d8f4","src/game/gestures.mjs":"60b94602a12eebe4ed302e4587facf14c61e613c6920da6bddfc8e8e0a4ba7a1","src/game/grouping.mjs":"c4085fd7b114769ef9e01a34c089d3f68d267742e8ba1a7398f0bd2ef9962e81","src/game/hold.mjs":"7deb7ad9c93000163edbf5e8f65abbdfe8aad21f7470daef38e9c891b81e9626","src/game/home-bot.mjs":"856e09be9a45da9905b974f38287e56dcb0f3441d3f4a816d50b7d0f31ab6c84","src/game/home-mark.mjs":"f6b314b40d62a02ff3af0cc964a468382aa3110208de30093f869a434fb1bb08","src/game/home-save.mjs":"010cc7caa451471aee6d48ac68886e9594b9545c1f3be8338db4a84b792368e2","src/game/houses.mjs":"bd16312e926793800046f567db668ca230d1caeb498f121fd88d846788218ec0","src/game/interval.mjs":"10e8c746ad087812f3a3220f7ec22d665acca1031facc2c3a95ebfc5d75c8f4d","src/game/last-dart.mjs":"eae55e944f74cf9cb73d9b67bbe8d659a26bb3418c5e3976e7e48ac73d913719","src/game/lessons.mjs":"52e105902dca8612abb0aa5883f7fc7896acf37554854fca145daea365108b31","src/game/lie.mjs":"d7271fab292a7d447551e22faf6458e8382cf0101c722dc15ac5cbcea74409d6","src/game/lingo.mjs":"9234fdef2d4e3fe571f212e5fc57ddfe16d95c43a2e2ec47530d60244ac6ccb6","src/game/locker.mjs":"82531272d1ad96b9d925af62f2dfbca80c4eb437768a2abac132b2405159f35c","src/game/markers.mjs":"e1012e1ee6d5af87b8540bdacff410e05ec4bfbf5cb97dd4b29b5b42e3fd450b","src/game/mastery.mjs":"3e3f6e46e55b8bb37841919baec926155ead217f181e7de5c84bce0886d173ac","src/game/match-routine.mjs":"520dbfb33e8756faf6cdb4f2c48e7175c2d03592e677ea05e2fc97ec83605410","src/game/nearest.mjs":"cb90d7c2616c1110f4c903e594d7099b135acd7a258f1f48b458363fbe91df57","src/game/orders.mjs":"cfc8e0277a77451b12c9c76b5553895d9a5e70878560fd5a895630a5bfefe6a7","src/game/pad-input.mjs":"22b52a18ccf888e4ca4cb0164f632aac19e9c336d82ea4282a9d31f07c6dfc98","src/game/perfect.mjs":"0f0f675d6a3c8ee9fa2abe903054283181966a665e8451d8936ac6c6376b43f2","src/game/physical.mjs":"9864c94f8d68b81ecc7aad50221fd1d8cae5744ece7c7cad3c852c0bca3b582b","src/game/placement.mjs":"6636d2760425c72c986780ccf2920b7fca1e6def6c339a841335d9c6c2504656","src/game/play-miss.mjs":"cd3ec71bb99ed7e35723a5d659d2705e0b72f12237ed116e209f1d158189824d","src/game/practice-book.mjs":"e7b6e12a70aad833a018ce04d03ea7af7b38722870685439e918ceb321c4436e","src/game/pressure-lines.mjs":"12ffc5d801b3ea0f7899d3562fdf10fd5d1f96aa3e37def7570bce736a08b43f","src/game/pressure.mjs":"36da2dd260ccc94b4314109ca01cee4768c189106d2e1292d797fe721d1466da","src/game/programme.mjs":"dddf28ffd5c0d88dcd8e626427b2c2fab54c0a0e5643bfaf9136fd505e5b9c00","src/game/race.mjs":"f5b7f50a5be96a6fc09c239186821c004e971199d323ed35664066c04caacafc","src/game/range.mjs":"49f84aaec13eecbc29b0f106b94d0c419f1dd13d67b8ee384d69f2f7ed4c39ee","src/game/review.mjs":"896b3cc1b7947a96471def07f5fa12aa282aa80557c4fd424808b30b8971cd87","src/game/rim-lessons.mjs":"fec8570f1ef5a9dcc6085a582fa32f759528bcea497c0a5f6f9cd9437f3b4c53","src/game/rim-rounds.mjs":"dcaa68b1d98e49b48d927aa0612a56a266d89e43637d4a61135d5d6dd5fd4f29","src/game/rival-kit.mjs":"30acaa97ce04d384d56d3065cacc3d7a0b68249a15be9d283043cfe6eef40b61","src/game/rivalry.mjs":"ed6426fada1f5ccf8615042e693aa9fe2f4bc7484734d66a1bb6db870b53e85d","src/game/route-book.mjs":"4c6a8800a0139c5d57e5f38f5a9160d8cb5ff94afe6e1f69c131c5bb58c8369d","src/game/route-guide.mjs":"e2773dd7d198562aee331540b09a19eb9546659588c49c46e17fe7f2dfc1ff6b","src/game/routine.mjs":"256b2830243b7defabace1fb653ed423d255ba42625e8efce9cb534fa156e9b3","src/game/same-double.mjs":"99e0ad6e36634fe4cecd829f680d167d55bc7d2c489fadb6ab13afe4c7de78f4","src/game/scorecard.mjs":"4b43b4d023f8202560d1f46723d54de20cc9324350ac6ebdec730d56d938d21f","src/game/scouts.mjs":"51d7d0384d8a8c17c86e2a5056bb398b9204f0305e0a694f6ccf68a387469d61","src/game/season.mjs":"4481bd2ca9340929662f96ba01feaf58bee442b2f6991ef361f0d7face6baac2","src/game/splits.mjs":"ac08a9dff0379ac230350c7a319a250c02f8f2f2cd93ffd4765eb146f58339a1","src/game/tactics.mjs":"06f5536fa0797719813eab2cab40027b27d207d7bfd6194ae3238d327ccaa246","src/game/tempo.mjs":"427725a3a238100552fec6d34f45f36fde79b6dcf55191d0c3bf92cbbf29cd73","src/game/throw-coach.mjs":"c610df5bc16a1ac663f67b6babe632845454a31c68ecc5390b945ae402d1e579","src/game/throw-cycle.mjs":"23f5f75a247e4e1c319a30c9e428b0dd68a51044863eb62cc11aac57bb63b3fe","src/game/transfer.mjs":"a11a87009425397cb8b23c69a65de1cb2fdc2bfe85fd3e3b02dd3bc32bd98222","src/game/treble-bridges.mjs":"1bcf8d4fef382e6b317eaa8a5e626949d28cb16b5fa1c8bc32593d545b962fda","src/game/treble-table.mjs":"af3851212821f0e369c0d523c08042ed00335215f381aa6ab3901d647bdabac8","src/game/trophies.mjs":"2060bdc2668709e0e7848417fd32e9d62cfe27d708fcd738b1a2a866ab6037f1","src/game/visit-pace.mjs":"2ee5f0adb77d5f56dc62494aeed7a5eee6614aa8dd73275ba809fdd81a01cf2a","src/game/visitors.mjs":"adccba0b1c8a4181a92256d9450ac51b46acbe557187fd837059edaa977b4b8f","src/game/wire-call.mjs":"14b6152030a119a2e41c3419fb6076eebbf317c4c9cc31fac17d32da2b7a1670","src/main.mjs":"1be0830b061b5508f8d05a8e72c53ce3439185e902849ccc26bf237ea2c56f4c","src/pro-routes.mjs":"8eae5705c41ceaa0d674690b853c5234ef857e7ebceb6d4a650a0aff7726e988","src/render/anatomy.mjs":"ceac3c87821cea177b73b7ccb663e46889d7e10f16695e5c18a67eb2141e1206","src/render/atmosphere.mjs":"e71e075c1609294ac3c8a45530c888ab7e7f50fe08a81b22cedfc920e5c75440","src/render/backroom.mjs":"609cc95e892e43df5d987378870c71ad5bc8d30b987a20df11016b26f7110894","src/render/baize.mjs":"75b57ffbd7bf5d54b7eea1515e60581b8131ad8e511282158e393acdca723bbf","src/render/board-kit.mjs":"8a9cbebaa33051720d191f298dbc4741ce0a238ebdfc522a73d08659f00bd5b3","src/render/body-block.mjs":"c2fb0790b828e16c1f118423521a7e6d412372472b845c25365e228d5ba43d29","src/render/booth-action.mjs":"ebf245aaecbcb20fabaa628c297b1e035abbb42b73d793a32801c1b66c171839","src/render/booth-cast.mjs":"515d3a7c283b805c99db5d3e340d17bc7ef1637b5b4e5c968d4d8a27d08002b0","src/render/booth-fits.mjs":"3765bb22b29124e7123c4ccbae98d70faf190d6aa42649b9f01d4cfec17876bb","src/render/booth-groom.mjs":"a4f466d78f3eb139b292f4275173e926254a5ed3f7ff36b3a70ef74a7117ab11","src/render/booth-set.mjs":"59d31bb8688cd0a54821b3378c042f7b269c0b8d3d089a5ad768851dc4452ed7","src/render/booth.mjs":"806b88737dd48445fa78877759eb352c046d9876c00378e8680589096d83ca8e","src/render/changeover.mjs":"257cb203fe795abe8be1086e062d9760ca5c050a51a6ed26f3bb3fc0a4b3069b","src/render/collect.mjs":"2f917fa1f152f7fa7305f0941dcbb45ab1125c24ef777cfe546b616a4bb614c9","src/render/dart-rig.mjs":"0fb9a7b4c15345c167cd9d4e29ab2f34a0c326bba1a6e615b538f344a4a53806","src/render/decider.mjs":"8a1ce0dd2bcbcd33186a7c86046ab2c5a58954265190a6534353ac301de0fb5b","src/render/digits.mjs":"e3bc114ca138902f9b9d10cd911f3dfa89df055cda2fa09a2dffd71e4dbb393b","src/render/drape.mjs":"6f7a60282c0e39e2c519575f42cb18f46a65df48b7465764f2236bb0f2dd4de1","src/render/entrances.mjs":"b366df144e4528426930add55bd482c1f007065cd397d476006de2f66889c4e2","src/render/face.mjs":"62988fb0b7896b6d101aae950f91fb2fae50afe8b698126ad296291e2cbd1276","src/render/fit.mjs":"26ffcadddb7a55c1e910d3b2195c51cbb37e96dadab625e7d35ff3219fca6582","src/render/flight.mjs":"7fffab89dbfc8205f5c3a857d77300010004ea33a4c46b4b2cbc015c45392a96","src/render/form.mjs":"ca52d0dde0d92ae078ccec21965efd31d1e6b9db481dcdac3304bf423586818c","src/render/geometry.mjs":"492595656ec046ce2ec248591a0f65dcdbcb257b57a8a58871125cbd65bf30c3","src/render/grip.mjs":"c1c796a06218c755312162eac22469afe31827d7612f5c3cbc0226370ee95b21","src/render/groom.mjs":"bc5e46dc0ac9e62d4dbf1ba38c9d77658dae207a29b4223d0877578441456b6e","src/render/hand.mjs":"d944db9d6a63316454b1bd361cc7e1526e7d7af9338049257180f4c6de4205ee","src/render/hold-view.mjs":"b720b2739d9b49e8963fbaf836f05442e6fde187d347599db48bc9fb3a4b4a84","src/render/home-ring.mjs":"be90e08d2c4f81ab209bcfa4fece2c487fa77bb3d87588495bac43769a2fd1be","src/render/home-wall.mjs":"81fe532ba180fbf75dd3fd24b2d18669f5d74091e5f5e2d9c9141b337e2558b7","src/render/impact.mjs":"d03ac86d04fa254385a37c99822215b684160762ca2267e910882125e04ee253","src/render/jersey.mjs":"73b21f47746b3490398320fbc567a5999347bebeb9d861171df7cb0571c45b95","src/render/keepsakes.mjs":"49484e7186547420b59a177f8554207fcd3675c48eddab1c78a5e2a39298b1d7","src/render/kit-light.mjs":"e29ece10ab4c3e505bef9ee260fc498c1392e64ec2a69179f4607ae0f4189c4f","src/render/kit.mjs":"7b1ffe9bc6e87fa20689b951d843d0692a84c613ae65593a06092dbebc0444a1","src/render/landing-lens.mjs":"cd31e0be3f7fd5b54d6c0c69d0ead6d699cb618d18091d925c8e70070c629887","src/render/lane-flight.mjs":"1081a413dfa9a4288e0675c08fa795d78a8c427aa73ce3467b2824662e322b96","src/render/lie-camera.mjs":"18ff97058e1b9017e00fa36cfddf1eeeb7124fe00b154bdd32cf40300f15a252","src/render/lighting.mjs":"5eb58e606f2360cc410af1b3a9b2490392943fbacc296d4e490f212c63b56469","src/render/limbs.mjs":"3c35d6eeaeb52db73a5263c26e56a5f372d4bd87f0c778e1c9c931b53b121e0c","src/render/marker.mjs":"d987bb1347485bdbeca11b58a1abca892c58f48982747a7b15ae62c7e2c17d99","src/render/mini-studio.mjs":"b483a5d5b7ca7cd69c8a2f6af2c8df0089c4bf52024baec6afcd0503532a2e5a","src/render/mounts.mjs":"64e5e2987fbbef7ed5ff5b281a59a90cd0923941695ca65cc9f5c16725d56676","src/render/number-ring.mjs":"057ce940edbc82d81c471a62aec454474b1429690d1993284eb0a90e92172fd3","src/render/paint.mjs":"4284213fea00e7233644fbfb850107506ba81d88321ff353b9fd98c8cd66e083","src/render/pavilion.mjs":"8f6e9e0f1a26afeb0b6af3203ad5c9ae19a6ed79a03c2ec8c48a31c7dadea82b","src/render/persona.mjs":"3965fe7c84139b9dca097e28fa210af73467e1bb4abba06183395a2f4ce6a9e0","src/render/pinch.mjs":"aeafe675514fa7931efb3ff4dd51c356d9767ebf923d0c0e6725d58c7ffcc840","src/render/players.mjs":"1b785d448fbb9ae7945d0cc7d0a9d01737887c6391bce0cabb5b33a5fda16bab","src/render/posture.mjs":"48e08b6e95748b3eff92b0bb3a16104e5f374ced87dae8ca1ea7bd4f2a24e0ad","src/render/props.mjs":"c3b4fcb4bc5e6d9eac2c182aba5f20ad27d3be399ab3100e6de6451470c535f2","src/render/quality.mjs":"9c913d3f9e8202f03157eace5de15704ee435831a432bb81a9d3292bc07bf3bb","src/render/reactions.mjs":"ae9bec34c2f5b3a5a36762098160597d9f00f82cf8be9014694fb09ad6332550","src/render/respect.mjs":"5bf202294b232230ecaebe42c61209d6b65e65dc64a2c681da7bed7c887b5254","src/render/result-lens.mjs":"217b045055bba2b13da4cfa99f4fd78484651859d6c75fc45b1edfaf5d7554e4","src/render/riff-hair.mjs":"18a542b2007a2e21bc1b1c913d2f72a076bf9a03a580d2a0d61cbafc5e9af261","src/render/rival-dart.mjs":"cb6f2707514bce88d8cdb035cb29e2a62487cd472708c469a2bf7b88dadd6a22","src/render/runway.mjs":"f69a5425074b3b3012f3f6e96dc814807a038552bff94a07ff52ea587ba85df0","src/render/scans.mjs":"7b73689420241a50a617158c95447da2ef11a2a416558da523911da72850a046","src/render/showcase.mjs":"05bf116c73316a0b56e89dd9f440704fb7643effe92e0b270da1cafc5d971cf3","src/render/souvenirs.mjs":"448500d4ac5b2df14c50c30c3e97a9055565ecc470f07571bcf5bb70bbd5665e","src/render/stroke.mjs":"291c21deeaa2740ba9dff59e402494291d5a97656266e913cc1dff08e8843f01","src/render/suspension.mjs":"ee13dd6d80ebe49566731204706e5bd22757991c47b7bcf88478fb1498a77b5a","src/render/tailor.mjs":"a9489303f74ec86f83068f1b1191cbe31472c6d36d483b975cf94f2b89e6c35a","src/render/terrace.mjs":"4faa874d1ae2af235a2ddc4f5e1d5306d07059bc435f084421d85b88edd2df32","src/render/textiles.mjs":"6441b183d6e18ca10baac6f1e9be70ae2b274cd16660c5804ce41c67c3af1c60","src/render/textures.mjs":"dd66e5a81f812ace54d788089a3bbcdf394785adcbda213c16dcdccad90bffd1","src/render/trousers.mjs":"830be7a341b742052f18f322b67146a5a2fda8819abecb59526b030d9fe62131","src/render/walk-on.mjs":"33b8c51baba4e3876b9bbed7c3ddb18b31db899cdf7996942a1c45ffd97f75cb","src/ui/academy-entry.mjs":"2e0acd295d4c3d78d1897fa9e455c980e061ef733eaa1fde6df4059b38fc2bb4","src/ui/academy.mjs":"51e4ec4bc4b2f98791fba7f6d3e19c2c2d590026640c1c26132fa38469615339","src/ui/banter.mjs":"693da24f7b8110c285bb7732bdbb45d8ee61fd5df44651ef78d20f697d246b7a","src/ui/board-card.mjs":"298aa1d43a61a70d84c23c38dcf01fae064e2d082cdd36b2c2dd77b9239ea299","src/ui/bulletin.mjs":"8b41ed132a9ed8feb1e4550f82ac7164816e5f38810b6afcb7218b0cc5d649c9","src/ui/cabinet.mjs":"9da6650708f3af265c3dd637151fc1c550d8074862bd5cfe51793309047132b8","src/ui/call-film.mjs":"190726759c42273174b42263c989aa0ed6ca4ae9ee206344d3049f145542ca39","src/ui/campaign.mjs":"aa86ca63b5d02d8dc2fb24c49a5cac89f38b83a69a904098fadf503870573cea","src/ui/cast.mjs":"2577423f3ccd0d8ee7cccf6a44ef6b88d88f55fac1427da5d355bd23abc514a4","src/ui/chalk-duel.mjs":"4f3ce286364512f1ba9dd5d7eb6b8aa806d515b4da44871d1efeed3fd2ea258f","src/ui/chalker.mjs":"6168eb9ceedd19f55743357117498bdfb22e8fcbe59b2e8903a5eb7e413e58d2","src/ui/chalkpad.mjs":"00c088ea8321c33ddbeb90bd06940a8451e38eae246ae894b8a723b315367e14","src/ui/chase-phone.mjs":"a9aa65cf262407b8f11bf30e59ca79a039ea6a8e867a0fb8310228e06a840a28","src/ui/club.mjs":"1461f66711d66d3e7e6387dde6ca644b0171116cd8ff335c5c21837b69a4946e","src/ui/coach-board.mjs":"d74693936ce3d972e872911153813aeace96adc876b2350ac1be35109792e7fa","src/ui/coach-room.mjs":"47de6b8a929d7a95c7f999696356c134f656f669d018c6884b2188c94b3d22d7","src/ui/collection.mjs":"a966ff2df7d5e4931444ad48874e6244d8f58f2f2ff3f130a48a7633d7b73345","src/ui/commentary.mjs":"1dbb76a26c5f4544cfceeb26fe888a0e7a1b1ed38aab4f1e451ac751959c2d29","src/ui/cover-view.mjs":"0360ca82c397cecde38878a68f21922f45417b5d16faed7a68e8606fcf0043b8","src/ui/daily.mjs":"de0bfec18fb81b59ea8381160b7a3a9e9190d810920acf4755d9d58b302df471","src/ui/diary.mjs":"9141bdb61bf6b5c0a1b005ce8b7ea5bdd9436d0f527f5eba55a43419df6762bb","src/ui/drill-desk.mjs":"497375d75f1fca1e2504abab9666efa9b5e487eedfc68805a4108ce93e8fb972","src/ui/drill-phone.mjs":"029b16a5167144baf50754cb66aaf5fae83d0d634736dba2dd071eff4cb42b83","src/ui/events.mjs":"6680321cde3b5514072830d032f5d12fcf1a98a62aacefb63f54e00ca784543e","src/ui/festival.mjs":"ed0e4f687ff0f9c891a2d31f481e223519a00dd7d7f4a26a2dc3826d752ab125","src/ui/film-example.mjs":"74001cacaa110c205e3c20cdaa5dfc10645ea5ed4090ad72935992c64972edf3","src/ui/film-marks.mjs":"c6c2fade9304501b583d6e41b747f3c61561549a8b19c5ab62163d35e62f7782","src/ui/film-room.mjs":"75832655f21653990a7f1700282d3006378da52244e0c751918c87b7c1e4e939","src/ui/film-study.mjs":"6186ab13a72275a4ae8b526169171a6a26af788fd349a90ca742d0dcf593c123","src/ui/film.mjs":"49177fe0ae2c05e9d5e10fd3b9640adc549b2ec60f469ac02374e9732b54d9ae","src/ui/finish-class.mjs":"011160ed22db07e7baac0473bf8e444b885efc363243308697ba25e69b302e96","src/ui/first-visit.mjs":"09002d1b172a06396edefc1dc124791fddfe1a99f4062b88bcb7bd4308b2de8c","src/ui/five-board.mjs":"a06349016c91b750d511aeca4010ae8b31c136c7b6fe326597f9c2b6cc2a31a7","src/ui/footing.mjs":"7f1f4fd4258c3f9c243fa383dac081f7f82b033147f9ae43d64053e54e2a9a86","src/ui/form-book.mjs":"6c4a79b5fcadba9af47e86b3346b5ea0ba7bed2003ff725a357315a459fd5bc5","src/ui/foyer.mjs":"3db571301691efd24b8b989c048aab550d534b2b5947195edcf558faed9626d5","src/ui/gamepad.mjs":"575099aecfc973f193072e8ac39cdcf95ba647ed022da5e92d4617066ccdcb3a","src/ui/gear.mjs":"9cfe07f1391e2073033860c166360290725f238a2ee0ea882e3b321ea010d7ca","src/ui/golden44.mjs":"eb60e9306f1635fcb41d5f94c7c8dc4bfc73d39aabc7075d00ec2f82c3ba71bd","src/ui/group.mjs":"db56322a90e3c9adba8732f13cb2998e99dae0939f96b62fcb1c4c5180b73af3","src/ui/hold.mjs":"d0752a04abdbde5eea7b4d1715dd8107048ecbc4909fa7534d1e6c115fbabd42","src/ui/home-board.mjs":"cb086bcb72e1013e003e1d919387c48f7d4d52205296775876038462202cb98a","src/ui/home-spot.mjs":"0c10eaef5841ab86078a868f0e0397c520d19e0a493fa00e9751e80531e73d2c","src/ui/input-desk.mjs":"182af2c98154e42395fc3991d668ce91e125dc76332a0e61be7705de1aa9df84","src/ui/interval.mjs":"c63aecc49a341046192138e540d96137fcbff493fdeee60d989f94fb29c2370e","src/ui/lesson-guide.mjs":"f23ce6785f4767008f1329b2b9a94c25cf14baf037783e98c9de823d4a027c39","src/ui/lie.mjs":"1e42339618c6d110b4e9bab166f051675f19586828a69c1092ff5bc05271a651","src/ui/locker.mjs":"c95634f417893e4506b78496197d2600ee38fa100cd909ada51d566b207a7d93","src/ui/matchroom.mjs":"fc8b3e99e021786110f91f4352e0a2548dd44cfaf6d3fb3d979a4172587fcb55","src/ui/optic.mjs":"a73949af8ca2e3b640cda6e0ef9e6231a98f2c181120f4892f4e526db65870ff","src/ui/pad-nav.mjs":"b2b564a1f2bda4de42e8d6823c2b12c8f91cc34669f58f61a79b3a756f810689","src/ui/pause.mjs":"5018d37662f5dc26e12d91053678317072a100014e579c6012d4d3b36328e260","src/ui/perfect.mjs":"5046c4157a3dcaf91cc3e79c46aef25d5984e108f11d36cc54a5f2e041bc7208","src/ui/play-miss.mjs":"d3424a86fbc0597e629fca79fdf785ccfb819f97bb88496072402fdb3a6a5055","src/ui/portraits.mjs":"b9290a8e3a805094f331be51b72092a5a5ceba9818a2b017136436f6e8ac3134","src/ui/practice-phone.mjs":"2e94d3cbc8d9e595d748c7dbec7c93e0df569209355632d205fc3c27a46b576c","src/ui/pub-modes.mjs":"544d8ba14687c91bcc772a204a4e2caf53a97db8fc7e38c64c01d6525f9b1151","src/ui/range.mjs":"00874dd4c3f9e3740c378d6a8e49db75e895e731f1df0a66561f88c71ed02f0e","src/ui/real-oche.mjs":"411db0fa93adf99792959a46a7c9a8904f6ccb5c04c3f2cc4ce4644da1e62afb","src/ui/rehearsal.mjs":"48ba136a5468582f5c123bbc8b507d04eba8c871366fd30c3c506bec37582c5a","src/ui/review.mjs":"5511d327f3cf72f05f25bac96b81a3b321ec19503b7f74a640013ad14157370b","src/ui/roster.mjs":"86cbc8cde8391b2ff73e4ca0988ed8aa42ea1e2b3777ab1dd8b57f71d91d6c92","src/ui/scorecard.mjs":"9e0bdfb60fc49f30746b65505e24d238f1907de06d783ba5216bde33adceb388","src/ui/scorer.mjs":"3b7ec699ba312c176c91929c13f51cdc191996ced30b4c8d8c75d17dc1ca480d","src/ui/season.mjs":"265454d7f2650564fa7f03674d3c88f917cba3fcbd4340e81f4c29398c1102b6","src/ui/sight.mjs":"bc981fd99ddd3cf868b09e4b40c7ee6297ba7baf2cddc3b3a96ba111f46a6220","src/ui/speaker.mjs":"b04a730a68510529696cfa56656593be71f1ba3d6a6e0b1eab92757103340431","src/ui/stage.mjs":"2f5bebe5cce384f1b1e6653d42ffc57374f74112c6183aa589e8bc97b389f37c","src/ui/stance.mjs":"cd9a14ff5f0bbebe8bbe399f58995ff3da92a348c8a2201a6fc6a40db02d59dd","src/ui/throw-film.mjs":"5f87e847c410e4efae23a9660c12e2d94429786861d4efc116d3f133bc361d33","src/ui/transfer.mjs":"776c3db12287650d614e4302234ec14b99594797b207e53b7d65c1cd0adb102a","src/ui/treble-table.mjs":"132e0f68873a13e4caf4591cb6980437d06f1d3f6ada1db3b56efb752ddfce34","src/ui/trev-portrait.mjs":"86b6c2b98ea950575b1c7bbd864ea8d3ab11b31f7df1803e1c14c5527489172b","src/ui/trophies.mjs":"17a4c5f8246122314f9f8ebcd33b5a657f47caeb68f184ffbf1ab82f8be08303","src/ui/twenty.mjs":"babcb4b4595eb4e1be01279c812e414f8144f1b44ff698232bd3fb10f1745499","src/ui/venues.mjs":"7351a43b885f0901ff363e7e5b3c20836af4697d8180bc95f467b13027c0dd4e","src/ui/view-tip.mjs":"cbed9e9d83911e7ed119e583aaf1820bf107846973b5cc96c904c56c9f040bc6","src/ui/visit-lens.mjs":"1c437e53d54ddcfd3e53cd2600d483d68594646803007379d2440b30d79c7ee5","src/ui/visit.mjs":"35b715c097a3b649e311f5c9919b45bb39705e51607a94fe6a74547bfc0a4a00","src/ui/wire-call.mjs":"896f2cae52a33f76f41aabb60eda6ee068fbe8a694957e5fb1ec52005460af7a","src/ui/world-ranking.mjs":"b0d5af532546f41d69ecd529a8062e08d4d3926c44a3b675fa54a5294ed8b3e3","vendor/three/three.module.min.mjs":"3e690ac7d180b0aadf0891bea39eec643e29e2d3e75c99b18689518665f69ba6"};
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
  `./src/ui/world-ranking.mjs?${CACHE_TAG}`,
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
